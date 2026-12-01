import { useState } from 'react';

import { checkoutUseCases } from '@/di/container';
import {
  CheckoutError,
  invalidFields,
  type CheckoutDraft,
  type CheckoutErrorCode,
  type CheckoutField,
  type SavedDetails,
} from '@/features/checkout/domain/entities/checkout';
import { useAsyncData } from '@/shared/hooks/use-async-data';

const loadDetails = () => checkoutUseCases.getSavedDetails();

const NOTHING_SAVED: SavedDetails = {
  name: '',
  phone: '',
  city: '',
  street: '',
};

/** Details to prefill the form with; a failed load just leaves it empty. */
export function useSavedDetails(): SavedDetails | null {
  const { data, status } = useAsyncData(loadDetails);
  return status === 'error' ? NOTHING_SAVED : data;
}

export function usePlaceOrder() {
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState<CheckoutErrorCode | null>(null);
  const [invalid, setInvalid] = useState<readonly CheckoutField[]>([]);

  /** The new order's id, or null when it wasn't placed. */
  async function place(
    draft: CheckoutDraft,
    expectedTotal: number,
    remember: boolean,
  ): Promise<string | null> {
    const fields = invalidFields(draft);
    setInvalid(fields);
    setError(null);
    if (fields.length > 0) return null;

    setIsPlacing(true);
    try {
      return await checkoutUseCases.placeOrder(draft, expectedTotal, remember);
    } catch (e) {
      setError(e instanceof CheckoutError ? e.code : 'unknown');
      setIsPlacing(false);
      return null;
    }
    // On success the button stays busy until the screen is replaced.
  }

  return {
    place,
    isPlacing,
    error,
    invalid,
    clearInvalid: (field: CheckoutField) =>
      setInvalid((fields) => fields.filter((value) => value !== field)),
  };
}
