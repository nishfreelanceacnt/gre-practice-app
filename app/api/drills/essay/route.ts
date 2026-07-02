import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken, adminDb } from '@/lib/firebase-admin';
import { getEssayBank, getEssayTask } from '@/lib/drill-data';
import { scoreEssay } from '@/lib/essay-scorer';
import { ESSAY_FREE_CREDITS } from '@/lib/types';
import type { UserRecord } from '@/lib/types';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function authUid(request: NextRequest): Promise<string | null> {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  try {
    return (await verifyIdToken(token)).uid;
  } catch {
    return null;
  }
}

// GET → a prompt to write on (prefers ones the user hasn't been graded on),
//       current credits, and past graded essays.
export async function GET(request: NextRequest) {
  const uid = await authUid(request);
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = adminDb();
  const [userSnap, essaysSnap] = await Promise.all([
    db.collection('users').doc(uid).get(),
    db.collection('drillEssays').where('uid', '==', uid).get(),
  ]);
  const user = userSnap.data() as UserRecord | undefined;
  const past = essaysSnap.docs
    .map((d) => d.data())
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));

  const total = ESSAY_FREE_CREDITS + (user?.drills?.essayCredits ?? 0);
  const used = user?.drills?.essayUsed ?? 0;

  const bank = getEssayBank();
  const gradedTaskIds = new Set(past.map((e) => e.taskId));
  const fresh = bank.filter((t) => !gradedTaskIds.has(t.id));
  const pool = fresh.length ? fresh : bank;
  const task = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;

  return NextResponse.json({
    task: task ? { id: task.id, task_type: task.task_type, prompt: task.prompt } : null,
    credits: { total, used, remaining: Math.max(0, total - used) },
    essays: past.map((e) => ({
      id: e.id,
      taskId: e.taskId,
      task_type: e.task_type,
      prompt: e.prompt,
      response: e.response,
      score: e.score,
      feedback: e.feedback,
      at: e.at,
    })),
  });
}

// POST { taskId, response } → grade the essay, consume one credit.
export async function POST(request: NextRequest) {
  const uid = await authUid(request);
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { taskId, response } = (await request.json()) as {
    taskId: string;
    response: string;
  };
  const task = getEssayTask(taskId);
  if (!task) return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
  if (!response || response.trim().length < 50) {
    return NextResponse.json(
      { error: 'Please write at least a short essay before submitting (50+ characters).' },
      { status: 400 },
    );
  }

  const db = adminDb();
  const userRef = db.collection('users').doc(uid);
  const userSnap = await userRef.get();
  const user = userSnap.data() as UserRecord | undefined;

  const total = ESSAY_FREE_CREDITS + (user?.drills?.essayCredits ?? 0);
  const used = user?.drills?.essayUsed ?? 0;
  if (used >= total) {
    return NextResponse.json(
      { error: 'No essay credits remaining — purchase more to continue', code: 'LIMIT' },
      { status: 403 },
    );
  }

  const result = await scoreEssay(
    { id: task.id, task_type: task.task_type, prompt: task.prompt },
    response,
  );

  const id = randomUUID();
  const record = {
    id,
    uid,
    taskId: task.id,
    task_type: task.task_type,
    prompt: task.prompt,
    response,
    score: result.score,
    feedback: result.feedback,
    at: Date.now(),
  };
  await db.collection('drillEssays').doc(id).set(record);
  await userRef.set({ drills: { essayUsed: used + 1 } }, { merge: true });

  return NextResponse.json({
    score: result.score,
    feedback: result.feedback,
    remaining: total - used - 1,
  });
}
