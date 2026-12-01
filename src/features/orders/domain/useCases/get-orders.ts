import type { OrderRepository } from '@/features/orders/domain/repositories/order-repository';

export function makeGetOrders(repository: OrderRepository) {
  return function getOrders() {
    return repository.getOrders();
  };
}

export function makeGetOrder(repository: OrderRepository) {
  return function getOrder(id: string) {
    return repository.getOrder(id);
  };
}
