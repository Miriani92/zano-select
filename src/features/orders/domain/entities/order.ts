import type { LocalizedText } from '@/shared/i18n/localized-text';

export type FulfilmentMethod = 'courier' | 'pickup';

/** Courier orders are paid by bank transfer, pickup ones in the store. */
export type PaymentMethod = 'bank_transfer' | 'cash_in_store' | 'card_in_store';

export type OrderStatus =
  'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

/** A product as it was sold; later price or name changes don't affect it. */
export interface OrderItem {
  id: string;
  brand: string;
  name: LocalizedText;
  imageUrl: string | null;
  /** Null for one-size products. */
  size: string | null;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  /** Shown to the customer; also the bank transfer reference. */
  number: number;
  status: OrderStatus;
  method: FulfilmentMethod;
  payment: PaymentMethod;
  name: string;
  phone: string;
  city: string | null;
  street: string | null;
  note: string | null;
  goodsTotal: number;
  deliveryFee: number;
  total: number;
  createdAt: Date;
  items: readonly OrderItem[];
}

export function orderItemCount(order: Order): number {
  return order.items.reduce((count, item) => count + item.quantity, 0);
}
