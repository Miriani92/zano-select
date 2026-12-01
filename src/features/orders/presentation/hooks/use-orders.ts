import { useMemo } from 'react';

import { orderUseCases } from '@/di/container';
import { useAsyncData } from '@/shared/hooks/use-async-data';

const loadOrders = () => orderUseCases.getOrders();

export function useOrders() {
  return useAsyncData(loadOrders);
}

/** `data` is null with status 'ready' when the order doesn't exist. */
export function useOrder(id: string) {
  const load = useMemo(() => () => orderUseCases.getOrder(id), [id]);
  return useAsyncData(load);
}
