import type { Product } from './product';

export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type FilterOption = 'ALL_ACTIVE' | 'PENDING' | 'PREPARING' | 'READY' ;

export interface OrderRecord {
    id: number;
    userId: number;
    status: OrderStatus;
    total: number;
    createdAt: string;
    items: OrderItemRecord[];
    user?: {
        id: number;
        name: string;
    };
}

export interface OrderItemRecord {
    id: number;
    orderId: number;
    productId: number;
    quantity: number;
    price: number;
    product: Product;
}

export interface Order {
    id: number,
    customerName: string;
    minutesAgo: number;
    status: OrderStatus,
    items: OrderItem[],
    total: number;
}

export interface OrderItem {
    name: string,
    quantity: number
}