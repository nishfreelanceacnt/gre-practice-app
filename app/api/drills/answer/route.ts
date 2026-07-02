import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getDrillQuestion } from '@/lib/drill-data';
import { isVerbalCorrect, isQuantCorrect } from '@/lib/scoring';
import { DRILL_FREE_LIMIT } from '@/lib/types';
import type {
  UserRecord,
  DrillProgressEntry,
  QuantQuestion,
  VerbalQuestion,
} from '@/lib/types';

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

  const { section, questionId, answer } = (await request.json()) as {
    section: 'quant' | 'verbal';
    questionId: string;
    answer: string | string[] | number;
  };
  if (!['quant', 'verbal'].includes(section) || !questionId) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const question = getDrillQuestion(section, questionId);
  if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 });

  const db = adminDb();
  const progressRef = db.collection('drillProgress').doc(uid);
  const [userSnap, progressSnap] = await Promise.all([
    db.collection('users').doc(uid).get(),
    progressRef.get(),
  ]);
  const user = userSnap.data() as UserRecord | undefined;
  const allProgress = (progressSnap.data() ?? {}) as Record<
    string,
    Record<string, DrillProgressEntry>
  >;
  const sectionProgress = allProgress[section] ?? {};

  // Enforce the unlock limit for questions not seen before
  const limit =
    (section === 'quant' ? user?.drills?.quantLimit : user?.drills?.verbalLimit) ??
    DRILL_FREE_LIMIT;
  const isNew = !sectionProgress[questionId];
  if (isNew && Object.keys(sectionProgress).length >= limit) {
    return NextResponse.json(
      { error: 'Question limit reached — upgrade to unlock more', code: 'LIMIT' },
      { status: 403 },
    );
  }

  const correct =
    section === 'quant'
      ? isQuantCorrect(question as QuantQuestion, answer)
      : isVerbalCorrect(question as VerbalQuestion, answer);

  const prev = sectionProgress[questionId];
  const entry: DrillProgressEntry = {
    answer,
    correct,
    attempts: (prev?.attempts ?? 0) + 1,
    lastAt: Date.now(),
  };

  await progressRef.set({ [section]: { [questionId]: entry } }, { merge: true });

  return NextResponse.json({
    correct,
    correctAnswer: (question as { correct: unknown }).correct,
    explanation: (question as { explanation?: string }).explanation ?? '',
  });
}
