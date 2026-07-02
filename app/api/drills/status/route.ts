import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getDrillBank, getEssayBank } from '@/lib/drill-data';
import { DRILL_FREE_LIMIT, ESSAY_FREE_CREDITS } from '@/lib/types';
import type { UserRecord, DrillProgressEntry } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  try {
    uid = (await verifyIdToken(token)).uid;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const db = adminDb();
  const [userSnap, progressSnap] = await Promise.all([
    db.collection('users').doc(uid).get(),
    db.collection('drillProgress').doc(uid).get(),
  ]);
  const user = userSnap.data() as UserRecord | undefined;
  const progress = (progressSnap.data() ?? {}) as Record<
    string,
    Record<string, DrillProgressEntry>
  >;

  const drills = user?.drills ?? {};

  function sectionStats(section: 'quant' | 'verbal') {
    const entries = Object.values(progress[section] ?? {});
    const limit = (section === 'quant' ? drills.quantLimit : drills.verbalLimit) ?? DRILL_FREE_LIMIT;
    return {
      limit,
      seen: entries.length,
      correct: entries.filter((e) => e.correct).length,
      bankSize: getDrillBank(section).length,
    };
  }

  const essayTotal = ESSAY_FREE_CREDITS + (drills.essayCredits ?? 0);
  const essayUsed = drills.essayUsed ?? 0;

  return NextResponse.json({
    quant: sectionStats('quant'),
    verbal: sectionStats('verbal'),
    essay: {
      total: essayTotal,
      used: essayUsed,
      remaining: Math.max(0, essayTotal - essayUsed),
      bankSize: getEssayBank().length,
    },
  });
}
