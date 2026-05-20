import Stripe from 'stripe';

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  _stripe = new Stripe(key, { apiVersion: '2026-04-22.dahlia' });
  return _stripe;
}

export const STRIPE_PRICES = {
  starter: {
    amount: 500,
    label: '10 Tests – $5',
    tier: 'starter' as const,
    tests: 10,
  },
  standard: {
    amount: 1000,
    label: '30 Tests – $10',
    tier: 'standard' as const,
    tests: 30,
  },
  full: {
    amount: 2000,
    label: 'All 100 Tests – $20',
    tier: 'full' as const,
    tests: 100,
  },
} as const;
