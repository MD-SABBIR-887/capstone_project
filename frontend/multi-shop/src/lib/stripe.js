import { loadStripe } from '@stripe/stripe-js';

import { STRIPE_PUBLISHABLE_KEY } from '../constant';

let promise = null;

/** Stripe.js, loaded once and only when card payment is used. null when no publishable key is set. */
export function getStripe() {
  if (!STRIPE_PUBLISHABLE_KEY) return Promise.resolve(null);
  promise ??= loadStripe(STRIPE_PUBLISHABLE_KEY);
  return promise;
}

export const cardPaymentsEnabled = Boolean(STRIPE_PUBLISHABLE_KEY);
