import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getTest, sanitizeTest } from '@/lib/test-data';
import { TIER_LIMITS } from '@/lib/types';
import type { UserRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  try {
    const decoded = await verifyIdToken(token);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const { id } = await params;
  const testId = parseInt(id, 10);
  if (isNaN(testId) || testId < 1 || testId > 100) {
    return NextResponse.json({ error: 'Invalid test id' }, { status: 400 });
  }

  // Check user tier
  const userSnap = await adminDb().collection('users').doc(uid).get();
  const user = userSnap.data() as UserRecord | undefined;
  const tier = user?.tier ?? 'free';
  const limit = TIER_LIMITS[tier];

  if (testId > limit) {
    return NextResponse.json({ error: 'Access denied — upgrade required' }, { status: 403 });
  }

  const test = getTest(testId);
  if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

  // Never send answer keys to the browser while a test is in progress
  return NextResponse.json({ test: sanitizeTest(test) });
}
