import { api } from './api';
import type { Product } from '../types/product';

export type ProductPayload = Omit<Product, 'id' | 'category'> & {
  categoryId: number;
};

export const productService = {
  async getAll(): Promise<Product[]> {
    const response = await api.get<Product[]>('/products');
    return response.data;
  },

  async getById(id: number): Promise<Product> {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  async create(payload: ProductPayload): Promise<Product> {
    const response = await api.post<Product>('/products', payload);
    return response.data;
  },

  async update(id: number, payload: Partial<ProductPayload>): Promise<Product> {
    const response = await api.patch<Product>(`/products/${id}`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/products/${id}`);
  },
};