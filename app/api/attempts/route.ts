import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getTest, getTestMeta } from '@/lib/test-data';
import { calculateScore } from '@/lib/scoring';
import { scoreEssay } from '@/lib/essay-scorer';
import { TIER_LIMITS } from '@/lib/types';
import type { UserRecord, SectionAnswers, TestAttempt } from '@/lib/types';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';
// Essay scoring calls OpenAI twice; allow time for slow responses so a
// 90-minute test never fails at submission.
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let uid: string;
  try {
    const decoded = await verifyIdToken(token);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const body = await request.json();
  const { testId, verbalAnswers, quantAnswers, writingAnswers } = body as {
    testId: number;
    verbalAnswers: SectionAnswers;
    quantAnswers: SectionAnswers;
    writingAnswers: Record<string, string>;
  };

  // Verify access
  const db = adminDb();
  const userSnap = await db.collection('users').doc(uid).get();
  const user = userSnap.data() as UserRecord | undefined;
  const tier = user?.tier ?? 'free';
  if (testId > TIER_LIMITS[tier]) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const test = getTest(testId);
  const meta = getTestMeta(testId);
  if (!test || !meta) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

  // Score Verbal + Quant
  const quantVerbalScore = calculateScore(
    test.sections.verbal.questions,
    test.sections.quant.questions,
    verbalAnswers,
    quantAnswers,
  );

  // Score essays with GPT-4o-mini (run in parallel)
  const writingScores = await Promise.all(
    test.sections.writing.tasks.map((task) =>
      scoreEssay(task, writingAnswers?.[task.id] ?? ''),
    ),
  );

  const score = { ...quantVerbalScore, writing: writingScores };

  const now = Date.now();
  const attemptId = randomUUID();

  const attempt: TestAttempt = {
    id: attemptId,
    uid,
    testId,
    filename: meta.filename,
    startedAt: now - 1000,
    completedAt: now,
    verbalAnswers,
    quantAnswers,
    writingAnswers: writingAnswers ?? {},
    score,
  };

  await db.collection('attempts').doc(attemptId).set(attempt);

  const completedTestIds = Array.from(
    new Set([...(user?.completedTestIds ?? []), testId]),
  );
  await db.collection('users').doc(uid).update({ completedTestIds });

  return NextResponse.json({ attemptId, score });
}
