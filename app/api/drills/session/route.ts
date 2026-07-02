import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { pickSessionQuestions, sanitizeDrillQuestion } from '@/lib/drill-data';
import { DRILL_FREE_LIMIT } from '@/lib/types';
import type { UserRecord, DrillProgressEntry, DifficultyMix } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  try {
    uid = (await verifyIdToken(token)).uid;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const body = await request.json();
  const section = body.section as 'quant' | 'verbal';
  if (!['quant', 'verbal'].includes(section)) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 });
  }
  const count = Math.min(Math.max(parseInt(body.count ?? '10', 10) || 10, 1), 25);
  const rawMix = (body.mix ?? { easy: 50, medium: 25, hard: 25 }) as DifficultyMix;
  const mixTotal = (rawMix.easy ?? 0) + (rawMix.medium ?? 0) + (rawMix.hard ?? 0) || 100;
  const mix: DifficultyMix = {
    easy: ((rawMix.easy ?? 0) / mixTotal) * 100,
    medium: ((rawMix.medium ?? 0) / mixTotal) * 100,
    hard: ((rawMix.hard ?? 0) / mixTotal) * 100,
  };

  const db = adminDb();
  const [userSnap, progressSnap] = await Promise.all([
    db.collection('users').doc(uid).get(),
    db.collection('drillProgress').doc(uid).get(),
  ]);
  const user = userSnap.data() as UserRecord | undefined;
  const sectionProgress = ((progressSnap.data() ?? {})[section] ?? {}) as Record<
    string,
    DrillProgressEntry
  >;

  const limit =
    (section === 'quant' ? user?.drills?.quantLimit : user?.drills?.verbalLimit) ??
    DRILL_FREE_LIMIT;
  const seenIds = new Set(Object.keys(sectionProgress));
  const wrongIds = new Set(
    Object.entries(sectionProgress)
      .filter(([, e]) => !e.correct)
      .map(([id]) => id),
  );
  const remainingNew = Math.max(0, limit - seenIds.size);

  const { questions } = pickSessionQuestions({
    section,
    uid,
    count,
    mix,
    seenIds,
    wrongIds,
    remainingNew,
  });

  if (questions.length === 0) {
    return NextResponse.json(
      { error: 'No questions available for this configuration' },
      { status: 404 },
    );
  }

  return NextResponse.json({
    questions: questions.map(sanitizeDrillQuestion),
    meta: { limit, seen: seenIds.size, remainingNew },
  });
}
