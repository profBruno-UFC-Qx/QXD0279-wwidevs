import api from './api';
import type { OrderRecord, OrderStatus } from '../types/order';

export interface CreateOrderPayload {
  items: {
    productId: number;
    quantity: number;
  }[];
}

export const orderService = {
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
    return data;
  },

  async cancel(id: number): Promise<OrderRecord> {
    const { data } = await api.patch<OrderRecord>(`/orders/${id}/cancel`);
    return data;
  },
};