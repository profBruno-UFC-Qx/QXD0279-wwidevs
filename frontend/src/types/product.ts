export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  active: boolean;
  imageUrl?: string;
  categoryId?: number | null;
  category?: import('./category').Category | null;
}