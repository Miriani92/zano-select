import type { SupabaseClient } from '@supabase/supabase-js';

import { CATALOG_BUCKET } from '@/features/catalog/data/dto/catalog-dto';
import {
  ORDER_COLUMNS,
  toOrder,
  type OrderDto,
} from '@/features/orders/data/dto/order-dto';
import type { OrderRepository } from '@/features/orders/domain/repositories/order-repository';

// Row-level security limits reads to the signed-in user's own orders.
export function createSupabaseOrderRepository(
  client: SupabaseClient,
): OrderRepository {
  const imageUrl = (path: string) =>
    client.storage.from(CATALOG_BUCKET).getPublicUrl(path).data.publicUrl;

  return {
    async getOrders() {
      const { data, error } = await client
        .from('orders')
        .select(ORDER_COLUMNS)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data as unknown as OrderDto[]).map((dto) =>
        toOrder(dto, imageUrl),
      );
    },
    async getOrder(id) {
      const { data, error } = await client
        .from('orders')
        .select(ORDER_COLUMNS)
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toOrder(data as unknown as OrderDto, imageUrl) : null;
    },
  };
}
