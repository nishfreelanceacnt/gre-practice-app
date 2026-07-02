'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import type { QuantQuestion, VerbalQuestion } from '@/lib/types';
import AuthGuard from '@/components/AuthGuard';
import TestTimer from '@/components/TestTimer';
import ReadingQuestion from '@/components/questions/ReadingQuestion';
import TextCompletionQuestion from '@/components/questions/TextCompletionQuestion';
import SentenceEquivalenceQuestion from '@/components/questions/SentenceEquivalenceQuestion';
import SingleQuestion from '@/components/questions/SingleQuestion';
import MultiQuestion from '@/components/questions/MultiQuestion';
import QuantCompareQuestion from '@/components/questions/QuantCompareQuestion';
import NumericQuestion from '@/components/questions/NumericQuestion';

type DrillQ = (QuantQuestion | VerbalQuestion) & { correct?: unknown; explanation?: string };
type Feedback = { correct: boolean; correctAnswer: unknown; explanation: string };

type Props = { params: Promise<{ section: string }> };

function SessionPlayer({ section }: { section: 'quant' | 'verbal' }) {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [questions, setQuestions] = useState<DrillQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [checking, setChecking] = useState(false);
  const [finished, setFinished] = useState(false);
  const timerSeconds = parseInt(searchParams.get('timer') ?? '0', 10);
  const requested = useRef(false);

  useEffect(() => {
    if (!user || requested.current) return;
    requested.current = true;
    const mix = {
      easy: parseInt(searchParams.get('easy') ?? '50', 10),
      medium: parseInt(searchParams.get('medium') ?? '25', 10),
      hard: parseInt(searchParams.get('hard') ?? '25', 10),
    };
    user.getIdToken().then((token) =>
      fetch('/api/drills/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          section,
          count: parseInt(searchParams.get('count') ?? '10', 10),
          mix,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.error) setError(data.error);
          else setQuestions(data.questions);
        })
        .catch(() => setError('Could not load questions.'))
        .finally(() => setLoading(false)),
    );
  }, [user, searchParams, section]);

  const q = questions[index];
  const answer = q ? answers[q.id] : undefined;
  const fb = q ? feedback[q.id] : undefined;

  async function checkAnswer() {
    if (!user || !q || answer === undefined || checking) return;
    setChecking(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/drills/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ section, questionId: q.id, answer }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'LIMIT') setError(data.error);
        else alert(data.error ?? 'Failed to check answer');
        return;
      }
      setFeedback((prev) => ({ ...prev, [q.id]: data }));
    } finally {
      setChecking(false);
    }
  }

  function next() {
    if (index + 1 >= questions.length) setFinished(true);
    else setIndex((i) => i + 1);
  }

  function renderQuestion(question: DrillQ, withResult: boolean) {
    // In feedback mode, graft the server's answer key back on so the
    // components can render correct/incorrect styling.
    const enriched = withResult && fb
      ? ({ ...question, correct: fb.correctAnswer, explanation: fb.explanation } as DrillQ)
      : question;
    const common = {
      answer: answers[question.id] as never,
      onChange: (val: unknown) =>
        !withResult && setAnswers((prev) => ({ ...prev, [question.id]: val })),
      showResult: withResult,
    };
    switch (enriched.type) {
      case 'reading': return <ReadingQuestion question={enriched} {...common} />;
      case 'text_completion': return <TextCompletionQuestion question={enriched} {...common} />;
      case 'sentence_equivalence': return <SentenceEquivalenceQuestion question={enriched} {...common} />;
      case 'single': return <SingleQuestion question={enriched} {...common} />;
      case 'multi': return <MultiQuestion question={enriched} {...common} />;
      case 'quant_compare': return <QuantCompareQuestion question={enriched} {...common} />;
      case 'numeric': return <NumericQuestion question={enriched} {...common} />;
      default: return null;
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-slate-600">{error}</p>
        <Link href="/drills" className="text-indigo-600 hover:underline text-sm">← Back to drills</Link>
      </div>
    );
  }

  if (finished) {
    const graded = questions.filter((qq) => feedback[qq.id]);
    const correct = graded.filter((qq) => feedback[qq.id].correct).length;
    const pct = graded.length ? Math.round((correct / graded.length) * 100) : 0;
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center">
          <h1 className="text-xl font-bold text-slate-900 mb-2">Session complete</h1>
          <p className={`text-5xl font-bold mb-1 ${pct >= 70 ? 'text-green-600' : pct >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
            {pct}%
          </p>
          <p className="text-sm text-slate-500 mb-6">{correct} of {graded.length} correct</p>
          <div className="flex gap-3">
            <Link href="/drills" className="flex-1 border border-slate-300 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
              Back to drills
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              New session
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasAnswer = answer !== undefined && answer !== null && answer !== '' &&
    (!Array.isArray(answer) || answer.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/drills" className="text-sm text-slate-400 hover:text-slate-600">✕</Link>
          <span className="text-sm font-semibold text-slate-900 capitalize">
            {section === 'quant' ? 'Quantitative' : 'Verbal'} Drill
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            q?.difficulty === 'easy' ? 'bg-green-50 text-green-700' :
            q?.difficulty === 'medium' ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
          }`}>
            {q?.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {timerSeconds > 0 && !finished && (
            <TestTimer initialSeconds={timerSeconds} onExpire={() => setFinished(true)} />
          )}
          <span className="text-sm text-slate-500">{index + 1} / {questions.length}</span>
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          {q && renderQuestion(q, !!fb)}

          {fb && (
            <div className={`mt-5 rounded-xl border p-4 text-sm ${
              fb.correct ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <p className="font-semibold mb-1">{fb.correct ? '✓ Correct!' : '✗ Not quite'}</p>
              {fb.explanation && <p className="text-slate-700">{fb.explanation}</p>}
            </div>
          )}

          {error && (
            <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              {error}{' '}
              <Link href="/drills" className="font-semibold underline">Upgrade</Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-white border-t border-slate-200 px-6 py-4 flex justify-end">
        {fb ? (
          <button
            onClick={next}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            {index + 1 >= questions.length ? 'Finish' : 'Next question →'}
          </button>
        ) : (
          <button
            onClick={checkAnswer}
            disabled={!hasAnswer || checking}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40"
          >
            {checking ? 'Checking…' : 'Check answer'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function DrillSessionPage({ params }: Props) {
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => { params.then(({ section: s }) => setSection(s)); }, [params]);

  if (section && !['quant', 'verbal'].includes(section)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Unknown drill section.
      </div>
    );
  }
  return (
    <AuthGuard>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>}>
        {section ? <SessionPlayer section={section as 'quant' | 'verbal'} /> : <div />}
      </Suspense>
    </AuthGuard>
  );
}
