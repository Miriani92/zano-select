import {
  normalizePhone,
  type CheckoutDraft,
} from '@/features/checkout/domain/entities/checkout';
import type { CheckoutRepository } from '@/features/checkout/domain/repositories/checkout-repository';

export function makeGetSavedDetails(repository: CheckoutRepository) {
  return function getSavedDetails() {
    return repository.getSavedDetails();
  };
}

/**
 * Places the order. Call only with a draft that has no invalid fields.
 * Saving the details is a convenience, so its failure never fails the order.
 */
export function makePlaceOrder(repository: CheckoutRepository) {
  return async function placeOrder(
    draft: CheckoutDraft,
    expectedTotal: number,
    remember: boolean,
  ): Promise<string> {
    const clean: CheckoutDraft = {
      ...draft,
      name: draft.name.trim(),
      phone: normalizePhone(draft.phone) ?? draft.phone,
      city: draft.city.trim(),
      street: draft.street.trim(),
      note: draft.note.trim(),
    };
    const orderId = await repository.placeOrder(clean, expectedTotal);
    if (remember) await repository.saveDetails(clean).catch(() => {});
    return orderId;
  };
}
