'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import TestTimer from '@/components/TestTimer';

type Task = { id: string; task_type: 'issue' | 'argument'; prompt: string };
type PastEssay = {
  id: string; taskId: string; task_type: string; prompt: string;
  response: string; score: number; feedback: string; at: number;
};
type Credits = { total: number; used: number; remaining: number };

function EssayContent() {
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [essays, setEssays] = useState<PastEssay[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; feedback: string } | null>(null);
  const [timed, setTimed] = useState(false);
  const [started, setStarted] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    const token = await user.getIdToken();
    const data = await fetch('/api/drills/essay', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    setTask(data.task);
    setCredits(data.credits);
    setEssays(data.essays ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function submit() {
    if (!user || !task || submitting) return;
    setSubmitting(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/drills/essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ taskId: task.id, response: text }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error ?? 'Submission failed'); return; }
      setResult({ score: data.score, feedback: data.feedback });
      setCredits((c) => (c ? { ...c, used: c.used + 1, remaining: data.remaining } : c));
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setResult(null);
    setText('');
    setStarted(false);
    setLoading(true);
    load();
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Essay Practice</h1>
            <p className="text-slate-500 text-sm mt-1">
              AI-graded on the official 0–6 rubric with written feedback
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-600">{credits?.remaining ?? 0}</p>
            <p className="text-xs text-slate-400">credits left</p>
          </div>
        </div>

        {result ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-sm text-slate-500 mb-2">Your score</p>
            <p className={`text-6xl font-bold mb-4 ${
              result.score >= 5 ? 'text-green-600' : result.score >= 3 ? 'text-yellow-500' : 'text-red-500'
            }`}>{result.score}<span className="text-2xl text-slate-300">/6</span></p>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-900 text-left leading-relaxed mb-6">
              <span className="font-semibold">Feedback: </span>{result.feedback}
            </div>
            <div className="flex gap-3 justify-center">
              <Link href="/drills" className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                Back to drills
              </Link>
              <button
                onClick={reset}
                disabled={(credits?.remaining ?? 0) <= 0}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                Write another
              </button>
            </div>
          </div>
        ) : task && (credits?.remaining ?? 0) > 0 ? (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-amber-700 uppercase">
                  {task.task_type === 'issue' ? 'Issue Task' : 'Argument Task'}
                </p>
                {started && timed && (
                  <TestTimer initialSeconds={30 * 60} onExpire={submit} />
                )}
              </div>
              <p className="text-slate-800 leading-relaxed text-sm">{task.prompt}</p>
            </div>

            {!started ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
                <label className="flex items-center gap-2 text-sm text-slate-700 justify-center mb-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={timed}
                    onChange={(e) => setTimed(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Timed — 30 minutes (GRE standard)
                </label>
                <button
                  onClick={() => setStarted(true)}
                  className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors"
                >
                  Start writing
                </button>
              </div>
            ) : (
              <>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={16}
                  placeholder="Write your essay here…"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">
                    {text.trim().split(/\s+/).filter(Boolean).length} words
                  </p>
                  <button
                    onClick={submit}
                    disabled={submitting || text.trim().length < 50}
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-40"
                  >
                    {submitting ? 'Grading… (10–20s)' : 'Submit for grading'}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-slate-600 mb-4">
              {(credits?.remaining ?? 0) <= 0
                ? 'You’ve used all your essay credits.'
                : 'No essay prompts available yet — check back soon.'}
            </p>
            <Link href="/drills" className="text-indigo-600 hover:underline text-sm">
              ← Back to drills{(credits?.remaining ?? 0) <= 0 && ' to buy more credits'}
            </Link>
          </div>
        )}

        {/* Past essays */}
        {essays.length > 0 && !result && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Past essays</h2>
            <div className="space-y-3">
              {essays.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                  className="w-full text-left bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1 mr-4">
                      <p className="text-xs font-semibold text-amber-700 uppercase mb-1">
                        {e.task_type === 'issue' ? 'Issue' : 'Argument'} · {new Date(e.at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-slate-600 truncate">{e.prompt}</p>
                    </div>
                    <span className={`text-xl font-bold shrink-0 ${
                      e.score >= 5 ? 'text-green-600' : e.score >= 3 ? 'text-yellow-500' : 'text-red-500'
                    }`}>{e.score}<span className="text-xs text-slate-300">/6</span></span>
                  </div>
                  {expanded === e.id && (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 cursor-default" onClick={(ev) => ev.stopPropagation()}>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-900">
                        <span className="font-semibold">Feedback: </span>{e.feedback}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600 whitespace-pre-wrap max-h-48 overflow-y-auto">
                        {e.response}
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function EssayDrillPage() {
  return (
    <AuthGuard>
      <EssayContent />
    </AuthGuard>
  );
}
