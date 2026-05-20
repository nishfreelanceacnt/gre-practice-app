'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { TIER_LIMITS } from '@/lib/types';
import type { GRETest } from '@/lib/types';
import TestInterface from '@/components/TestInterface';
import AuthGuard from '@/components/AuthGuard';

type Props = { params: Promise<{ id: string }> };

export default function TestPage({ params }: Props) {
  const [testId, setTestId] = useState<number | null>(null);
  const [test, setTest] = useState<GRETest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user, userRecord } = useAuth();
  const router = useRouter();

  // Resolve params Promise (Next.js 16)
  useEffect(() => {
    params.then(({ id }) => setTestId(parseInt(id, 10)));
  }, [params]);

  useEffect(() => {
    if (!testId || !user || !userRecord) return;

    const limit = TIER_LIMITS[userRecord.tier];
    if (testId > limit) {
      setError(`Test #${testId} requires a higher plan. Please upgrade from your dashboard.`);
      return;
    }

    user.getIdToken().then((token) =>
      fetch(`/api/test/${testId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => {
          if (r.status === 403) throw new Error('You do not have access to this test.');
          if (!r.ok) throw new Error('Failed to load test.');
          return r.json();
        })
        .then((data) => setTest(data.test))
        .catch((e) => setError(e.message)),
    );
  }, [testId, user, userRecord]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 max-w-md text-center">
          <p className="font-semibold mb-1">Access denied</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="text-indigo-600 text-sm hover:underline"
        >
          ← Back to dashboard
        </button>
      </div>
    );
  }

  if (!test || testId === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Loading test…</p>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <TestInterface test={test} testId={testId} />
    </AuthGuard>
  );
}
