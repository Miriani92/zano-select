import type {
  FulfilmentMethod,
  PaymentMethod,
} from '@/features/orders/domain/entities/order';
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from '@/shared/config/store';

/** What the shopper fills in on the checkout screen. */
export interface CheckoutDraft {
  method: FulfilmentMethod;
  payment: PaymentMethod;
  name: string;
  phone: string;
  /** City, village and street are only used for courier orders. */
  city: string;
  street: string;
  note: string;
}

/** Contact details a shopper chose to keep for next time. */
export interface SavedDetails {
  name: string;
  phone: string;
  city: string;
  street: string;
}

export function deliveryFee(
  method: FulfilmentMethod,
  goodsTotal: number,
): number {
  return method === 'courier' && goodsTotal < FREE_DELIVERY_FROM
    ? DELIVERY_FEE
    : 0;
}

/** Keeps the payment valid when the shopper switches between the methods. */
export function paymentFor(
  method: FulfilmentMethod,
  current: PaymentMethod,
): PaymentMethod {
  if (method === 'courier') return 'bank_transfer';
  return current === 'bank_transfer' ? 'cash_in_store' : current;
}

// A Georgian mobile number: 9 digits starting with 5, "+995" optional.
const GEORGIAN_MOBILE = /^5\d{8}$/;

/** The 9-digit form, or null when it isn't a Georgian mobile number. */
export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/[\s()-]/g, '').replace(/^(\+995|995)/, '');
  return GEORGIAN_MOBILE.test(digits) ? digits : null;
}

export type CheckoutField = 'name' | 'phone' | 'city' | 'street';

export function invalidFields(draft: CheckoutDraft): CheckoutField[] {
  const invalid: CheckoutField[] = [];
  if (!draft.name.trim()) invalid.push('name');
  if (!normalizePhone(draft.phone)) invalid.push('phone');
  if (draft.method === 'courier') {
    if (!draft.city.trim()) invalid.push('city');
    if (!draft.street.trim()) invalid.push('street');
  }
  return invalid;
}

export const CHECKOUT_ERRORS = [
  'insufficient_stock',
  'total_changed',
  'empty_cart',
  'too_many_open_orders',
] as const;

export type CheckoutErrorCode = (typeof CHECKOUT_ERRORS)[number] | 'unknown';

export class CheckoutError extends Error {
  readonly code: CheckoutErrorCode;

  constructor(code: CheckoutErrorCode) {
    super(code);
    this.name = 'CheckoutError';
    this.code = code;
  }
}
