'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { sendGAEvent } from '@next/third-parties/google';
import { useAuth } from '@/lib/auth-context';
import { DRILL_PACKS, ESSAY_PACKS } from '@/lib/types';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';

type SectionStatus = { limit: number; seen: number; correct: number; bankSize: number };
type EssayStatus = { total: number; used: number; remaining: number; bankSize: number };
type Status = { quant: SectionStatus; verbal: SectionStatus; essay: EssayStatus };

const MIX_PRESETS: Record<string, { easy: number; medium: number; hard: number; label: string }> = {
  default: { easy: 50, medium: 25, hard: 25, label: 'Standard (50/25/25)' },
  balanced: { easy: 34, medium: 33, hard: 33, label: 'Balanced (34/33/33)' },
  challenge: { easy: 0, medium: 50, hard: 50, label: 'Challenge (0/50/50)' },
  hardcore: { easy: 0, medium: 0, hard: 100, label: 'Hard only' },
  warmup: { easy: 100, medium: 0, hard: 0, label: 'Easy only' },
};

function DrillsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [config, setConfig] = useState({ count: 10, mix: 'default', timed: true });
  const purchaseTracked = useRef(false);

  useEffect(() => {
    if (!user) return;
    user.getIdToken().then((token) =>
      fetch('/api/drills/status', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then(setStatus),
    );
  }, [user]);

  // Back from Stripe
  useEffect(() => {
    if (searchParams.get('payment') !== 'success' || purchaseTracked.current) return;
    purchaseTracked.current = true;
    sendGAEvent('event', 'purchase', { product: searchParams.get('product') ?? 'unknown' });
    // Webhook may lag — refetch status shortly
    const t = setTimeout(() => {
      user?.getIdToken().then((token) =>
        fetch('/api/drills/status', { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .then(setStatus),
      );
    }, 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user]);

  async function buy(product: string) {
    if (!user) return;
    sendGAEvent('event', 'begin_checkout', { product });
    setCheckoutLoading(product);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Checkout failed');
      window.location.href = data.url;
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Could not start checkout.');
      setCheckoutLoading(null);
    }
  }

  function startSession(section: 'quant' | 'verbal') {
    const mix = MIX_PRESETS[config.mix];
    const perQ = section === 'quant' ? 105 : 90; // GRE pace in seconds/question
    const params = new URLSearchParams({
      count: String(config.count),
      easy: String(mix.easy),
      medium: String(mix.medium),
      hard: String(mix.hard),
      timer: config.timed ? String(config.count * perQ) : '0',
    });
    router.push(`/drills/${section}?${params}`);
  }

  function SectionCard({ section, title, color }: { section: 'quant' | 'verbal'; title: string; color: string }) {
    const s = status?.[section];
    const packs = Object.entries(DRILL_PACKS).filter(([, p]) => p.section === section);
    const accuracy = s && s.seen > 0 ? Math.round((s.correct / s.seen) * 100) : null;
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h2 className={`text-lg font-semibold ${color}`}>{title}</h2>
          {s && (
            <span className="text-xs text-slate-400">
              {s.seen} / {s.limit} questions used
            </span>
          )}
        </div>
        {s ? (
          <>
            <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
              <div
                className="bg-indigo-500 rounded-full h-2"
                style={{ width: `${Math.min(100, (s.seen / s.limit) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mb-4">
              {accuracy !== null ? `${accuracy}% accuracy so far` : 'No questions attempted yet'}
              {s.seen >= s.limit && ' — limit reached, revisits only'}
            </p>
            <button
              onClick={() => startSession(section)}
              disabled={s.bankSize === 0}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 mb-4"
            >
              {s.bankSize === 0 ? 'Coming soon' : 'Start practice session'}
            </button>
            {s.limit < 500 && s.bankSize > 0 && (
              <div className="space-y-1.5 mt-auto">
                {packs
                  .filter(([, p]) => p.limit > s.limit)
                  .map(([key, p]) => (
                    <button
                      key={key}
                      onClick={() => buy(key)}
                      disabled={!!checkoutLoading}
                      className="w-full flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm hover:border-indigo-400 transition-colors disabled:opacity-60"
                    >
                      <span className="text-slate-700">{p.limit} questions</span>
                      <span className="font-bold text-indigo-600">
                        {checkoutLoading === key ? '…' : `$${p.price}`}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </>
        ) : (
          <div className="h-24 bg-slate-50 rounded-lg animate-pulse" />
        )}
      </div>
    );
  }

  const e = status?.essay;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Drill Practice</h1>
          <p className="text-slate-500 text-sm mt-1">
            Focused practice by section — instant feedback, explanations, and your choice of
            difficulty. Try {status ? status.quant.limit >= 100 ? 'your' : '10 free' : '…'} questions
            per section.
          </p>
        </div>

        {/* Session settings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Session settings</h2>
          <div className="flex flex-wrap gap-6 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Questions</label>
              <select
                value={config.count}
                onChange={(ev) => setConfig((c) => ({ ...c, count: parseInt(ev.target.value, 10) }))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {[5, 10, 15, 20, 25].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Difficulty mix</label>
              <select
                value={config.mix}
                onChange={(ev) => setConfig((c) => ({ ...c, mix: ev.target.value }))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {Object.entries(MIX_PRESETS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.timed}
                onChange={(ev) => setConfig((c) => ({ ...c, timed: ev.target.checked }))}
                className="w-4 h-4 accent-indigo-600"
              />
              Timed (GRE pace)
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SectionCard section="quant" title="Quantitative" color="text-blue-700" />
          <SectionCard section="verbal" title="Verbal" color="text-violet-700" />

          {/* Essay card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold text-emerald-700">Essay Grading</h2>
              {e && <span className="text-xs text-slate-400">{e.remaining} credits left</span>}
            </div>
            {e ? (
              <>
                <p className="text-xs text-slate-500 mb-4 mt-1">
                  Write an essay on a real GRE-style prompt and get an AI score (0–6) with
                  detailed feedback. {e.used === 0 && 'Your first one is free.'}
                </p>
                <Link
                  href="/drills/essay"
                  className={`w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-colors mb-4 ${
                    e.bankSize === 0
                      ? 'bg-slate-100 text-slate-400 pointer-events-none'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {e.bankSize === 0 ? 'Coming soon' : 'Write an essay'}
                </Link>
                <div className="space-y-1.5 mt-auto">
                  {Object.entries(ESSAY_PACKS).map(([key, p]) => (
                    <button
                      key={key}
                      onClick={() => buy(key)}
                      disabled={!!checkoutLoading}
                      className="w-full flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm hover:border-emerald-400 transition-colors disabled:opacity-60"
                    >
                      <span className="text-slate-700">{p.credits} essay gradings</span>
                      <span className="font-bold text-emerald-600">
                        {checkoutLoading === key ? '…' : `$${p.price}`}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-24 bg-slate-50 rounded-lg animate-pulse" />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DrillsPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>}>
        <DrillsContent />
      </Suspense>
    </AuthGuard>
  );
}
