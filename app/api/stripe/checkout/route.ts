import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getStripe, STRIPE_PRICES } from '@/lib/stripe';
import { TIER_PRICES, DRILL_PACKS, ESSAY_PACKS, DRILL_FREE_LIMIT } from '@/lib/types';
import type { UserRecord, UserTier } from '@/lib/types';

const TIER_ORDER: Record<UserTier, number> = { free: 0, starter: 1, standard: 2, full: 3 };

export const dynamic = 'force-dynamic';

type Purchase = {
  name: string;
  description: string;
  amountCents: number;
  metadata: Record<string, string>;
  successPath: string;
};

function resolveTierPurchase(tier: string, user: UserRecord | undefined): Purchase | { error: string } {
  const priceConfig = STRIPE_PRICES[tier as keyof typeof STRIPE_PRICES];
  if (!priceConfig) return { error: 'Invalid tier' };

  const currentTier: UserTier = user?.tier ?? 'free';
  if (TIER_ORDER[tier as UserTier] <= TIER_ORDER[currentTier]) {
    return { error: 'You already have this plan or a higher one' };
  }
  const creditCents = currentTier === 'free' ? 0 : TIER_PRICES[currentTier] * 100;
  return {
    name: `GRE Practice — ${priceConfig.label}`,
    description:
      creditCents > 0
        ? `Upgrade to ${priceConfig.tests} full-length GRE practice tests (credit applied for your current plan)`
        : `Unlock ${priceConfig.tests} full-length GRE practice tests`,
    amountCents: priceConfig.amount - creditCents,
    metadata: { tier },
    successPath: `/dashboard?payment=success&tier=${tier}`,
  };
}

function resolveDrillPurchase(product: string, user: UserRecord | undefined): Purchase | { error: string } {
  if (product in ESSAY_PACKS) {
    const pack = ESSAY_PACKS[product];
    return {
      name: `GRE Practice — ${pack.label}`,
      description: `${pack.credits} AI-graded essay assessments (added to your balance)`,
      amountCents: pack.price * 100,
      metadata: { product },
      successPath: `/drills?payment=success&product=${product}`,
    };
  }
  const pack = DRILL_PACKS[product];
  if (!pack) return { error: 'Invalid product' };

  const currentLimit =
    (pack.section === 'quant' ? user?.drills?.quantLimit : user?.drills?.verbalLimit) ??
    DRILL_FREE_LIMIT;
  if (pack.limit <= currentLimit) {
    return { error: 'You already have this pack or a larger one' };
  }
  // Upgrade credit: what they paid for their current pack in the same section
  const currentPack = Object.values(DRILL_PACKS).find(
    (p) => p.section === pack.section && p.limit === currentLimit,
  );
  const creditCents = (currentPack?.price ?? 0) * 100;
  return {
    name: `GRE Practice — ${pack.label}`,
    description:
      creditCents > 0
        ? `Upgrade to ${pack.limit} ${pack.section} drill questions (credit applied for your current pack)`
        : `Unlock ${pack.limit} ${pack.section} drill questions with instant feedback`,
    amountCents: pack.price * 100 - creditCents,
    metadata: { product },
    successPath: `/drills?payment=success&product=${product}`,
  };
}

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  let email: string | undefined;
  try {
    const decoded = await verifyIdToken(token);
    uid = decoded.uid;
    email = decoded.email;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const { tier, product } = await request.json();

  const db = adminDb();
  const userSnap = await db.collection('users').doc(uid).get();
  const user = userSnap.data() as UserRecord | undefined;

  const purchase = product
    ? resolveDrillPurchase(product, user)
    : resolveTierPurchase(tier, user);
  if ('error' in purchase) {
    return NextResponse.json({ error: purchase.error }, { status: 400 });
  }

  // Reuse or create Stripe customer
  const stripe = getStripe();
  let customerId = user?.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({ email, metadata: { uid } });
    customerId = customer.id;
    await db.collection('users').doc(uid).set({ stripeCustomerId: customerId }, { merge: true });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: { name: purchase.name, description: purchase.description },
          unit_amount: purchase.amountCents,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${appUrl}${purchase.successPath}`,
    cancel_url: `${appUrl}${product ? '/drills' : '/dashboard'}?payment=cancelled`,
    metadata: { uid, ...purchase.metadata },
  });

  return NextResponse.json({ url: session.url });
}
