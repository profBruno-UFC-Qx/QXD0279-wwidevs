export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type FilterOption = 'ALL_ACTIVE' | 'PENDING' | 'PREPARING' | 'READY' ;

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