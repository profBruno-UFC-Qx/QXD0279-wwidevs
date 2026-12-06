import type { OrderStatus } from '../types/order';

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pendente',
  PREPARING: 'Em preparo',
  READY: 'Pronto!',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
};

export const orderStatusColors: Record<OrderStatus, string> = {
  PENDING: 'warning',
  PREPARING: 'info',
  READY: 'success',
  COMPLETED: 'success',
  CANCELLED: 'error',
};

export function formatOrderNumber(id: number): string {
  return `#ORD${String(id).padStart(3, '0')}`;
}

export function formatOrderDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatOrderTotal(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value));
}

