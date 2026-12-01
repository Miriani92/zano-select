import type {
  CheckoutDraft,
  SavedDetails,
} from '@/features/checkout/domain/entities/checkout';

export interface CheckoutRepository {
  /** Empty strings for anything not saved yet. */
  getSavedDetails(): Promise<SavedDetails>;
  /** Keeps the phone and, for courier orders, the address. */
  saveDetails(draft: CheckoutDraft): Promise<void>;
  /**
   * Orders the cart and resolves with the new order's id. Rejects with
   * CheckoutError, e.g. when the total differs from `expectedTotal`.
   */
  placeOrder(draft: CheckoutDraft, expectedTotal: number): Promise<string>;
}
