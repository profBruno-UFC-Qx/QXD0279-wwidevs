import api from './api';

export interface CreateOrderPayload {
  items: {
    productId: number;
    quantity: number;
  }[];
}

export const orderService = {
  async create(payload: CreateOrderPayload) {
    const { data } = await api.post('/orders', payload);
    return data;
  },
};