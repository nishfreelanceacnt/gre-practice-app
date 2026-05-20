import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getStripe, STRIPE_PRICES } from '@/lib/stripe';
import type { UserRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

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

  const { tier } = await request.json();
  const priceConfig = STRIPE_PRICES[tier as keyof typeof STRIPE_PRICES];
  if (!priceConfig) return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });

  const db = adminDb();
  const userSnap = await db.collection('users').doc(uid).get();
  const user = userSnap.data() as UserRecord | undefined;

  // Reuse or create Stripe customer
  const stripe = getStripe();
  let customerId = user?.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({ email, metadata: { uid } });
    customerId = customer.id;
    await db.collection('users').doc(uid).update({ stripeCustomerId: customerId });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `GRE Practice — ${priceConfig.label}`,
            description: `Unlock ${priceConfig.tests} full-length GRE practice tests`,
          },
          unit_amount: priceConfig.amount,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${appUrl}/dashboard?payment=success`,
    cancel_url: `${appUrl}/dashboard?payment=cancelled`,
    metadata: { uid, tier },
  });

  return NextResponse.json({ url: session.url });
}
