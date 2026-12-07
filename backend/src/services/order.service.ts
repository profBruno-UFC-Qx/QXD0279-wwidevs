import { In } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Order, OrderStatus } from '../models/Order';
import { OrderItem } from '../models/Orderitem';
import { Product } from '../models/Product';
import { UserRole } from '../models/User';
import {
  AppError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../shared/errors';

export interface CreateOrderItemDTO {
  productId: number;
  quantity: number;
}

const STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PREPARING'],
  PREPARING: ['READY'],
  READY: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

const arredonda = (value: number) => Math.round(value * 100) / 100;

export class OrderService {
  private orderRepository = AppDataSource.getRepository(Order);

  private sanitizeOrder(order: Order): Order {
    if (order.user && 'password' in order.user) {
      const { password, ...safeUser } = order.user as Order['user'] & {
        password?: string;
      };
      order.user = safeUser as Order['user'];
    }
    return order;
  }

  async create(userId: number, items: CreateOrderItemDTO[]) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new ValidationError('O pedido precisa ter pelo menos um item.');
    }

    // Valida e agrupa produtos repetidos
    const quantities = new Map<number, number>();
    for (const item of items) {
      if (
        !Number.isInteger(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        throw new ValidationError('Item inválido.');
      }
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity
      );
    }

    return AppDataSource.transaction(async (manager) => {
      let total = 0;
      const products = await manager.findBy(Product, {
        id: In([...quantities.keys()]),
      });

      if (products.length !== quantities.size) {
        throw new NotFoundError('Um ou mais produtos não existem.');
      }

      const inactive = products.find((product) => !product.active);
      if (inactive) {
        throw new ValidationError(
          `O produto "${inactive.name}" não está disponível.`
        );
      }

      const itemsData: {
        productId: number;
        quantity: number;
        price: number;
        stockDeducted: boolean;
      }[] = [];
      for (const product of products) {
        const quantity = quantities.get(product.id)!;
        const price = Number(product.price);
        const stockDeducted = product.stockQuantity !== null;

        if (stockDeducted) {
          if (quantity > product.stockQuantity) {
            throw new ConflictError(
              `Estoque insuficiente para "${product.name}". Disponível: ${product.stockQuantity}.`
            );
          }

          const stockUpdate = await manager
            .createQueryBuilder()
            .update(Product)
            .set({ stockQuantity: () => '"stock_quantity" - :quantity' })
            .where('"id" = :productId', { productId: product.id })
            .andWhere('"stock_quantity" >= :quantity', { quantity })
            .andWhere('"stock_quantity" IS NOT NULL')
            .execute();

          if (stockUpdate.affected !== 1) {
            throw new ConflictError(
              `Estoque insuficiente para "${product.name}". Atualize o carrinho e tente novamente.`
            );
          }

          product.stockQuantity -= quantity;
        }

        total += price * quantity;
        itemsData.push({
          productId: product.id,
          quantity,
          price,
          stockDeducted,
        });
      }

      const order = manager.create(Order, {
        userId,
        status: 'PENDING',
        total: arredonda(total),
      });

      const savedOrder = await manager.save(order);

      const orderItems = itemsData.map((item) =>
        manager.create(OrderItem, {
          orderId: savedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          stockDeducted: item.stockDeducted,
        })
      );

      await manager.save(orderItems);

      return manager.findOneOrFail(Order, {
        where: { id: savedOrder.id },
        relations: { items: { product: true } },
      });
    });
  }

  //  pedidos do cliente
  async listByUser(userId: number) {
    return this.orderRepository.find({
      where: { userId },
      relations: { items: { product: true } },
      order: { createdAt: 'DESC' },
    });
  }

  // para admin e funcionário
  async listAll(status?: OrderStatus) {
    const orders = await this.orderRepository.find({
      where: status ? { status } : {},
      relations: { items: { product: true }, user: true },
      order: { createdAt: 'ASC' },
    });

    return orders.map((order) => this.sanitizeOrder(order));
  }

  // para o order details
  async getById(orderId: number, userId: number, role: UserRole) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { items: { product: true }, user: true },
    });

    if (!order) {
      throw new NotFoundError('Pedido não encontrado.');
    }

    if (role === 'CUSTOMER' && order.userId !== userId) {
      throw new AppError('Acesso negado.', 403);
    }

    return this.sanitizeOrder(order);
  }

  async updateStatus(orderId: number, newStatus: OrderStatus) {
    const order = await this.orderRepository.findOneBy({ id: orderId });
    if (!order) {
      throw new NotFoundError('Pedido não encontrado.');
    }

    if (!STATUS_FLOW[order.status].includes(newStatus)) {
      throw new ConflictError(
        `Não é possível mudar de ${order.status} para ${newStatus}.`
      );
    }

    order.status = newStatus;
    return this.orderRepository.save(order);
  }

  // Cliente: só cancela se ainda estiver PENDING
  async cancel(orderId: number, userId: number) {
    return AppDataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        relations: { items: true },
      });
      if (!order) {
        throw new NotFoundError('Pedido não encontrado.');
      }

      if (order.userId !== userId) {
        throw new AppError('Acesso negado.', 403);
      }

      if (order.status !== 'PENDING') {
        throw new ConflictError(
          'O pedido só pode ser cancelado enquanto estiver pendente.'
        );
      }

      const cancellation = await manager.update(
        Order,
        { id: orderId, status: 'PENDING' },
        { status: 'CANCELLED' },
      );
      if (cancellation.affected !== 1) {
        throw new ConflictError(
          'O pedido só pode ser cancelado enquanto estiver pendente.'
        );
      }

      for (const item of order.items) {
        if (item.stockDeducted) {
          const product = await manager.findOneBy(Product, { id: item.productId });
          if (product && product.stockQuantity !== null) {
            product.stockQuantity += item.quantity;
            await manager.save(product);
          }
        }
      }

      order.status = 'CANCELLED';
      return order;
    });
  }
}