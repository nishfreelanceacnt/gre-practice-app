import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { adminDb } from '@/lib/firebase-admin';
import { DRILL_PACKS, ESSAY_PACKS } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');

  if (!sig) return NextResponse.json({ error: 'No signature' }, { status: 400 });

  const stripe = getStripe();
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return NextResponse.json({ error: 'Webhook signature failed' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { uid, tier, product } = session.metadata ?? {};
    const users = adminDb().collection('users');
    if (uid && tier) {
      await users.doc(uid).update({ tier });
    } else if (uid && product) {
      if (product in ESSAY_PACKS) {
        await users.doc(uid).set(
          { drills: { essayCredits: FieldValue.increment(ESSAY_PACKS[product].credits) } },
          { merge: true },
        );
      } else if (product in DRILL_PACKS) {
        const pack = DRILL_PACKS[product];
        const field = pack.section === 'quant' ? 'quantLimit' : 'verbalLimit';
        await users.doc(uid).set({ drills: { [field]: pack.limit } }, { merge: true });
      }
    }
  }

  return NextResponse.json({ received: true });
}
