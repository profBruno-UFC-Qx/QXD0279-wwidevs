import { api } from './api';
import type { Category } from '../types/category';

export type CategoryPayload = Omit<Category, 'id'>;

export const categoryService = {
  async getAll(): Promise<Category[]> {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },

  async getById(id: number): Promise<Category> {
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },

  async create(payload: CategoryPayload): Promise<Category> {
    const response = await api.post<Category>('/categories', payload);
    return response.data;
  },

  async update(id: number, payload: CategoryPayload): Promise<Category> {
    const response = await api.patch<Category>(`/categories/${id}`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};