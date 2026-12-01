import type { SupabaseClient } from '@supabase/supabase-js';

import {
  CHECKOUT_ERRORS,
  CheckoutError,
} from '@/features/checkout/domain/entities/checkout';
import type { CheckoutRepository } from '@/features/checkout/domain/repositories/checkout-repository';

interface DetailsDto {
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  city: string | null;
  street: string | null;
}

// Details live on the user's profile row; orders go through place_order.
export function createSupabaseCheckoutRepository(
  client: SupabaseClient,
): CheckoutRepository {
  return {
    async getSavedDetails() {
      const { data, error } = await client
        .from('profiles')
        .select('first_name, last_name, phone, city, street')
        .maybeSingle<DetailsDto>();
      if (error) throw new Error(error.message);
      return {
        name: [data?.first_name, data?.last_name].filter(Boolean).join(' '),
        phone: data?.phone ?? '',
        city: data?.city ?? '',
        street: data?.street ?? '',
      };
    },

    async saveDetails(draft) {
      const { data } = await client.auth.getSession();
      const id = data.session?.user.id;
      if (!id) throw new Error('Not signed in');
      // Columns left out (the name, or a pickup order's address) keep their value.
      const { error } = await client.from('profiles').upsert(
        {
          id,
          phone: draft.phone,
          ...(draft.method === 'courier'
            ? { city: draft.city, street: draft.street }
            : {}),
        },
        { onConflict: 'id' },
      );
      if (error) throw new Error(error.message);
    },

    async placeOrder(draft, expectedTotal) {
      const { data, error } = await client.rpc('place_order', {
        p_method: draft.method,
        p_payment: draft.payment,
        p_name: draft.name,
        p_phone: draft.phone,
        p_city: draft.city,
        p_street: draft.street,
        p_note: draft.note,
        p_expected_total: expectedTotal,
      });
      if (error) {
        const code = CHECKOUT_ERRORS.find((value) => value === error.message);
        throw new CheckoutError(code ?? 'unknown');
      }
      return data as string;
    },
  };
}
