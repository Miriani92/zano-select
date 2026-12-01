import type { Order } from '@/features/orders/domain/entities/order';

// The signed-in user's own orders. They are created by checkout.
export interface OrderRepository {
  /** Newest first. */
  getOrders(): Promise<readonly Order[]>;
  /** Null when there is no such order for this user. */
  getOrder(id: string): Promise<Order | null>;
}
