import api from './api';
<<<<<<< HEAD
=======
import type { OrderRecord, OrderStatus } from '../types/order';
>>>>>>> telas_admin

export interface CreateOrderPayload {
  items: {
    productId: number;
    quantity: number;
  }[];
}

export const orderService = {
<<<<<<< HEAD
  async create(payload: CreateOrderPayload) {
    const { data } = await api.post('/orders', payload);
=======
  async create(payload: CreateOrderPayload): Promise<OrderRecord> {
    const { data } = await api.post<OrderRecord>('/orders', payload);
    return data;
  },

  async getMine(): Promise<OrderRecord[]> {
    const { data } = await api.get<OrderRecord[]>('/orders/my');
    return data;
  },

  async getAll(): Promise<OrderRecord[]> {
    const { data } = await api.get<OrderRecord[]>('/orders');
    return data;
  },

  async getById(id: number): Promise<OrderRecord> {
    const { data } = await api.get<OrderRecord>(`/orders/${id}`);
    return data;
  },

  async updateStatus(id: number, status: OrderStatus): Promise<OrderRecord> {
    const { data } = await api.patch<OrderRecord>(`/orders/${id}/status`, { status });
>>>>>>> telas_admin
    return data;
  },
};