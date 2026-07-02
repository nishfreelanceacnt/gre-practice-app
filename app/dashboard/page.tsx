'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { sendGAEvent } from '@next/third-parties/google';
import { useAuth } from '@/lib/auth-context';
import { TIER_LIMITS, TIER_LABELS } from '@/lib/types';
import type { TestMeta, UserTier } from '@/lib/types';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';

const UPGRADE_TIERS: { tier: Exclude<UserTier, 'free'>; label: string; price: number; tests: number }[] = [
  { tier: 'starter', label: 'Starter', price: 5, tests: 10 },
  { tier: 'standard', label: 'Standard', price: 10, tests: 30 },
  { tier: 'full', label: 'Full Access', price: 20, tests: 100 },
];

function DashboardContent() {
  const { user, userRecord, refreshUserRecord } = useAuth();
  const searchParams = useSearchParams();
  const [tests, setTests] = useState<TestMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const autoUpgradeRan = useRef(false);
  const purchaseTracked = useRef(false);

  // Back from Stripe: track the purchase and refresh the tier
  useEffect(() => {
    if (searchParams.get('payment') !== 'success' || purchaseTracked.current) return;
    purchaseTracked.current = true;
    sendGAEvent('event', 'purchase', { tier: searchParams.get('tier') ?? 'unknown' });
    // The webhook can lag the redirect by a moment — refresh again shortly after
    refreshUserRecord();
    const t = setTimeout(() => refreshUserRecord(), 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    fetch('/api/tests')
      .then((r) => r.json())
      .then((data) => setTests(data.tests ?? []))
      .finally(() => setLoading(false));
  }, []);

  // Auto-trigger checkout if ?upgrade=<tier> is in the URL
  useEffect(() => {
    const plan = searchParams.get('upgrade');
    if (!plan || !user || autoUpgradeRan.current) return;
    autoUpgradeRan.current = true;
    handleUpgrade(plan);
  }, [searchParams, user]);

  async function handleUpgrade(tier: string) {
    if (!user) return;
    sendGAEvent('event', 'begin_checkout', { tier });
    setCheckoutLoading(tier);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tier }),
      });
      if (!res.ok) throw new Error('Failed to create checkout');
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      alert('Could not start checkout. Please try again.');
    } finally {
      setCheckoutLoading(null);
    }
  }

  const tier = userRecord?.tier ?? 'free';
  const limit = TIER_LIMITS[tier];
  const completedIds = userRecord?.completedTestIds ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome{userRecord?.displayName ? `, ${userRecord.displayName.split(' ')[0]}` : ''}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            You are on the{' '}
            <span className="font-medium text-indigo-600">{TIER_LABELS[tier]}</span> plan —{' '}
            {tier === 'full' ? 'all 100 tests unlocked' : `tests 1–${limit} available`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Test list */}
          <div className="lg:col-span-3">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Practice Tests</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tests.map((test) => {
                  const unlocked = test.id <= limit;
                  const completed = completedIds.includes(test.id);
                  return (
                    <div
                      key={test.id}
                      className={`relative rounded-xl border p-4 flex items-start gap-4 ${
                        unlocked
                          ? 'bg-white border-slate-200 hover:border-indigo-300 transition-colors'
                          : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                          completed
                            ? 'bg-green-100 text-green-700'
                            : unlocked
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {completed ? '✓' : test.id}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm ${unlocked ? 'text-slate-900' : 'text-slate-400'}`}>
                          GRE Test #{test.id}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {test.meta.topic_mix.slice(0, 3).map((t) => (
                            <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              {t}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span>15V · 15Q · 2W</span>
                          <span className={
                            test.meta.difficulty_distribution.hard > 5 ? 'text-red-400' :
                            test.meta.difficulty_distribution.hard > 2 ? 'text-yellow-500' : 'text-green-500'
                          }>
                            {test.meta.difficulty_distribution.hard > 5 ? 'Hard' :
                             test.meta.difficulty_distribution.hard > 2 ? 'Medium' : 'Easy'} mix
                          </span>
                        </div>
                      </div>
                      {unlocked ? (
                        <Link
                          href={`/test/${test.id}`}
                          className="shrink-0 text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-1"
                        >
                          {completed ? 'Retake' : 'Start'} →
                        </Link>
                      ) : (
                        <button
                          onClick={() => handleUpgrade(
                            UPGRADE_TIERS.find(u => TIER_LIMITS[u.tier] >= test.id)?.tier ?? 'full'
                          )}
                          className="shrink-0 text-slate-300 mt-1 text-lg hover:text-indigo-400 transition-colors"
                          title="Unlock this test"
                        >
                          🔒
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <Link
              href="/drills"
              className="block bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 p-5 hover:border-emerald-400 transition-colors"
            >
              <h3 className="font-semibold text-slate-900 mb-1 text-sm">✨ New: Drill Practice</h3>
              <p className="text-xs text-slate-500 mb-2">
                Practice Quant, Verbal, or Essays on their own — pick your difficulty, get instant
                feedback and explanations.
              </p>
              <span className="text-xs font-semibold text-emerald-700">Try 10 free questions →</span>
            </Link>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-1 text-sm">Your progress</h3>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-3xl font-bold text-indigo-600">{completedIds.length}</span>
                <span className="text-slate-500 text-sm mb-1">tests completed</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-indigo-500 rounded-full h-2 transition-all"
                  style={{ width: `${Math.min(100, (completedIds.length / limit) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {completedIds.length} / {limit} unlocked tests
              </p>
            </div>

            {tier !== 'full' && (
              <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-5">
                <h3 className="font-semibold text-slate-900 mb-1 text-sm">Unlock more tests</h3>
                <p className="text-xs text-slate-500 mb-3">One-time payment, access forever</p>
                <div className="space-y-2">
                  {UPGRADE_TIERS.filter((u) => TIER_LIMITS[u.tier] > limit).map((u) => (
                    <button
                      key={u.tier}
                      onClick={() => handleUpgrade(u.tier)}
                      disabled={!!checkoutLoading}
                      className="w-full flex items-center justify-between bg-white border border-indigo-200 rounded-lg px-3 py-3 hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-sm disabled:opacity-60 shadow-sm"
                    >
                      <span>
                        <span className="font-semibold text-slate-900">{u.label}</span>
                        <span className="text-slate-500 ml-1 text-xs">· {u.tests} tests</span>
                      </span>
                      <span className="font-bold text-indigo-600">
                        {checkoutLoading === u.tier ? '...' : `$${u.price}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Dashboard() {
  return (
    <AuthGuard>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>}>
        <DashboardContent />
      </Suspense>
    </AuthGuard>
  );
}
