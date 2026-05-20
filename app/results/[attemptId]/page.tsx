'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import type { TestAttempt, GRETest } from '@/lib/types';
import { isVerbalCorrect, isQuantCorrect } from '@/lib/scoring';
import ReadingQuestion from '@/components/questions/ReadingQuestion';
import TextCompletionQuestion from '@/components/questions/TextCompletionQuestion';
import SentenceEquivalenceQuestion from '@/components/questions/SentenceEquivalenceQuestion';
import SingleQuestion from '@/components/questions/SingleQuestion';
import MultiQuestion from '@/components/questions/MultiQuestion';
import QuantCompareQuestion from '@/components/questions/QuantCompareQuestion';
import NumericQuestion from '@/components/questions/NumericQuestion';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';

type Props = { params: Promise<{ attemptId: string }> };

export default function ResultsPage({ params }: Props) {
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [test, setTest] = useState<GRETest | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'verbal' | 'quant' | 'writing'>('verbal');
  const { user } = useAuth();

  useEffect(() => {
    params.then(({ attemptId: id }) => setAttemptId(id));
  }, [params]);

  useEffect(() => {
    if (!attemptId || !user) return;
    user.getIdToken().then((token) =>
      fetch(`/api/attempts/${attemptId}`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then(({ attempt, test: t }) => {
          setAttempt(attempt);
          setTest(t);
          setLoading(false);
        }),
    );
  }, [attemptId, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!attempt || !test) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Results not found.
      </div>
    );
  }

  const { score } = attempt;
  const verbalQs = test.sections.verbal.questions;
  const quantQs = test.sections.quant.questions;

  function ScoreCard({ label, section }: { label: string; section: 'verbal' | 'quant' }) {
    if (!score) return null;
    const s = score[section];
    const pct = Math.round((s.correct / s.total) * 100);
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
        <p className="text-sm font-medium text-slate-500 mb-2">{label}</p>
        <p className="text-5xl font-bold text-indigo-600">{s.scaled}</p>
        <p className="text-xs text-slate-400 mt-1">Scaled (130–170)</p>
        <div className="mt-4 bg-slate-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${pct >= 70 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {s.correct} / {s.total} correct ({pct}%)
        </p>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Results: GRE Test #{attempt.testId}</h1>
              <p className="text-slate-500 text-sm mt-1">
                Completed on {new Date(attempt.completedAt ?? attempt.startedAt).toLocaleDateString()}
              </p>
            </div>
            <Link
              href="/dashboard"
              className="text-sm text-indigo-600 hover:underline"
            >
              ← Dashboard
            </Link>
          </div>

          {/* Score cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <ScoreCard label="Verbal Reasoning" section="verbal" />
            <ScoreCard label="Quantitative Reasoning" section="quant" />
            {attempt.score?.writing?.map((ws) => (
              <div key={ws.taskId} className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
                <p className="text-sm font-medium text-slate-500 mb-2">
                  {ws.task_type === 'issue' ? 'Issue Essay' : 'Argument Essay'}
                </p>
                <p className={`text-5xl font-bold ${
                  ws.score >= 5 ? 'text-green-600' :
                  ws.score >= 3 ? 'text-yellow-500' : 'text-red-500'
                }`}>{ws.score}</p>
                <p className="text-xs text-slate-400 mt-1">Score (0–6)</p>
                <div className="mt-4 bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${ws.score >= 5 ? 'bg-green-500' : ws.score >= 3 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${(ws.score / 6) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Tabs for review */}
          <div className="border-b border-slate-200 mb-6">
            <div className="flex gap-6">
              {(['verbal', 'quant', 'writing'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-medium capitalize border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab === 'quant' ? 'Quantitative' : tab === 'verbal' ? 'Verbal' : 'Writing'}
                </button>
              ))}
            </div>
          </div>

          {/* Question review */}
          <div className="space-y-6">
            {activeTab === 'verbal' &&
              verbalQs.map((q, i) => {
                const answer = attempt.verbalAnswers[q.id];
                const correct = isVerbalCorrect(q, answer);
                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-xl border p-6 ${
                      correct ? 'border-green-200' : answer !== undefined ? 'border-red-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-slate-500">V{i + 1}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          correct
                            ? 'bg-green-50 text-green-700'
                            : answer !== undefined
                            ? 'bg-red-50 text-red-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {correct ? '✓ Correct' : answer !== undefined ? '✗ Incorrect' : 'Skipped'}
                      </span>
                    </div>
                    {q.type === 'reading' && (
                      <ReadingQuestion question={q} answer={answer as string} onChange={() => {}} showResult />
                    )}
                    {q.type === 'text_completion' && (
                      <TextCompletionQuestion question={q} answer={answer as string | string[]} onChange={() => {}} showResult />
                    )}
                    {q.type === 'sentence_equivalence' && (
                      <SentenceEquivalenceQuestion question={q} answer={answer as string[]} onChange={() => {}} showResult />
                    )}
                  </div>
                );
              })}

            {activeTab === 'quant' &&
              quantQs.map((q, i) => {
                const answer = attempt.quantAnswers[q.id];
                const correct = isQuantCorrect(q, answer);
                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-xl border p-6 ${
                      correct ? 'border-green-200' : answer !== undefined ? 'border-red-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-slate-500">Q{i + 1}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          correct
                            ? 'bg-green-50 text-green-700'
                            : answer !== undefined
                            ? 'bg-red-50 text-red-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {correct ? '✓ Correct' : answer !== undefined ? '✗ Incorrect' : 'Skipped'}
                      </span>
                    </div>
                    {q.type === 'single' && (
                      <SingleQuestion question={q} answer={answer as string} onChange={() => {}} showResult />
                    )}
                    {q.type === 'multi' && (
                      <MultiQuestion question={q} answer={answer as string[]} onChange={() => {}} showResult />
                    )}
                    {q.type === 'quant_compare' && (
                      <QuantCompareQuestion question={q} answer={answer as string} onChange={() => {}} showResult />
                    )}
                    {q.type === 'numeric' && (
                      <NumericQuestion question={q} answer={answer as number} onChange={() => {}} showResult />
                    )}
                  </div>
                );
              })}

            {activeTab === 'writing' && (
              <div className="space-y-6">
                {test.sections.writing.tasks.map((task) => {
                  const ws = attempt.score?.writing?.find((w) => w.taskId === task.id);
                  const userEssay = attempt.writingAnswers?.[task.id] ?? '';
                  return (
                    <div key={task.id} className="bg-white rounded-xl border border-slate-200 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-amber-700 uppercase">
                          {task.task_type === 'issue' ? 'Issue Task' : 'Argument Task'}
                        </p>
                        {ws && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">AI Score</span>
                            <span className={`text-lg font-bold ${
                              ws.score >= 5 ? 'text-green-600' :
                              ws.score >= 3 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {ws.score}<span className="text-sm font-normal text-slate-400">/6</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-slate-800 leading-relaxed mb-4">
                        {task.prompt}
                      </div>

                      {ws?.feedback && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800 mb-4">
                          <span className="font-semibold">AI Feedback: </span>
                          {ws.feedback}
                        </div>
                      )}

                      {userEssay ? (
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Your response</p>
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                            {userEssay}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">No response submitted.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
