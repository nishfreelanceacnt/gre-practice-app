'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { sendGAEvent } from '@next/third-parties/google';
import { useAuth } from '@/lib/auth-context';
import type { GRETest, SectionAnswers } from '@/lib/types';
import TestTimer from './TestTimer';
import ReadingQuestion from './questions/ReadingQuestion';
import TextCompletionQuestion from './questions/TextCompletionQuestion';
import SentenceEquivalenceQuestion from './questions/SentenceEquivalenceQuestion';
import SingleQuestion from './questions/SingleQuestion';
import MultiQuestion from './questions/MultiQuestion';
import QuantCompareQuestion from './questions/QuantCompareQuestion';
import NumericQuestion from './questions/NumericQuestion';

type Section = 'verbal' | 'quant' | 'writing';

type Props = {
  test: GRETest;
  testId: number;
};

const VERBAL_SECONDS = 22 * 60;
const QUANT_SECONDS = 26 * 60;

export default function TestInterface({ test, testId }: Props) {
  const { user } = useAuth();
  const router = useRouter();

  const [section, setSection] = useState<Section>('verbal');
  const [qIndex, setQIndex] = useState(0);
  const [verbalAnswers, setVerbalAnswers] = useState<SectionAnswers>({});
  const [quantAnswers, setQuantAnswers] = useState<SectionAnswers>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [sectionComplete, setSectionComplete] = useState<Set<Section>>(new Set());

  useEffect(() => {
    sendGAEvent('event', 'test_started', { test_id: testId });
  }, [testId]);

  const verbalQs = test.sections.verbal.questions;
  const quantQs = test.sections.quant.questions;
  const writingTasks = test.sections.writing.tasks;

  const currentQuestions =
    section === 'verbal' ? verbalQs : section === 'quant' ? quantQs : [];
  const currentTask = section === 'writing' ? writingTasks[qIndex] : null;
  const currentQ = section !== 'writing' ? currentQuestions[qIndex] : null;
  const totalQ = section === 'writing' ? writingTasks.length : currentQuestions.length;

  function getAnswer() {
    if (!currentQ) return null;
    const answers = section === 'verbal' ? verbalAnswers : quantAnswers;
    return answers[currentQ.id] ?? null;
  }

  function setAnswer(val: unknown) {
    if (!currentQ) return;
    if (section === 'verbal') {
      setVerbalAnswers((prev) => ({ ...prev, [currentQ.id]: val as string | string[] }));
    } else {
      setQuantAnswers((prev) => ({ ...prev, [currentQ.id]: val as string | string[] | number }));
    }
  }

  function toggleFlag() {
    if (!currentQ) return;
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQ.id)) next.delete(currentQ.id);
      else next.add(currentQ.id);
      return next;
    });
  }

  function getStatus(_id: string, idx: number, sec: Section) {
    const answers = sec === 'verbal' ? verbalAnswers : quantAnswers;
    const qs = sec === 'verbal' ? verbalQs : quantQs;
    const q = qs[idx];
    if (!q) return 'unanswered';
    const ans = answers[q.id];
    const answered = Array.isArray(ans) ? ans.length > 0 : ans !== undefined && ans !== null && ans !== '';
    if (flagged.has(q.id)) return 'flagged';
    if (answered) return 'answered';
    return 'unanswered';
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const token = await user?.getIdToken();
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ testId, verbalAnswers, quantAnswers, writingAnswers }),
      });
      if (!res.ok) throw new Error('Submit failed');
      const { attemptId } = await res.json();
      sendGAEvent('event', 'test_completed', { test_id: testId });
      router.push(`/results/${attemptId}`);
    } catch {
      setSubmitting(false);
      alert('Failed to submit. Please try again.');
    }
  }

  function advanceSection() {
    setSectionComplete((prev) => new Set([...prev, section]));
    if (section === 'verbal') { setSection('quant'); setQIndex(0); }
    else if (section === 'quant') { setSection('writing'); setQIndex(0); }
    else { handleSubmit(); }
  }

  function renderQuestion() {
    if (section === 'writing' && currentTask) {
      return (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-5">
            <p className="text-xs font-semibold text-amber-700 uppercase mb-2">
              {currentTask.task_type === 'issue' ? 'Issue Task' : 'Argument Task'}
            </p>
            <p className="text-slate-800 leading-relaxed">{currentTask.prompt}</p>
          </div>
          <textarea
            value={writingAnswers[currentTask.id] ?? ''}
            onChange={(e) =>
              setWritingAnswers((prev) => ({ ...prev, [currentTask.id]: e.target.value }))
            }
            rows={12}
            placeholder="Write your essay here..."
            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <p className="text-xs text-slate-400 text-right">
            {(writingAnswers[currentTask.id] ?? '').length} characters
          </p>
        </div>
      );
    }

    if (!currentQ) return null;

    const rawAnswer = getAnswer();

    if (currentQ.type === 'reading') {
      return (
        <ReadingQuestion
          question={currentQ}
          answer={rawAnswer as string | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'text_completion') {
      return (
        <TextCompletionQuestion
          question={currentQ}
          answer={rawAnswer as string | string[] | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'sentence_equivalence') {
      return (
        <SentenceEquivalenceQuestion
          question={currentQ}
          answer={rawAnswer as string[] | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'single') {
      return (
        <SingleQuestion
          question={currentQ}
          answer={rawAnswer as string | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'multi') {
      return (
        <MultiQuestion
          question={currentQ}
          answer={rawAnswer as string[] | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'quant_compare') {
      return (
        <QuantCompareQuestion
          question={currentQ}
          answer={rawAnswer as string | null}
          onChange={setAnswer}
        />
      );
    }
    if (currentQ.type === 'numeric') {
      return (
        <NumericQuestion
          question={currentQ}
          answer={rawAnswer as number | null}
          onChange={setAnswer}
        />
      );
    }
    return null;
  }

  const sectionLabel =
    section === 'verbal' ? 'Verbal Reasoning' : section === 'quant' ? 'Quantitative Reasoning' : 'Analytical Writing';

  const typeLabel = currentQ ? currentQ.type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <div className="w-56 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-3">Sections</div>
          {(['verbal', 'quant', 'writing'] as Section[]).map((sec) => (
            <button
              key={sec}
              disabled={sec !== section && !sectionComplete.has(sec)}
              onClick={() => { setSection(sec); setQIndex(0); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                sec === section
                  ? 'bg-indigo-600 text-white font-medium'
                  : sectionComplete.has(sec)
                  ? 'text-slate-600 hover:bg-slate-50'
                  : 'text-slate-400 cursor-not-allowed'
              }`}
            >
              {sec === 'verbal' ? 'Verbal' : sec === 'quant' ? 'Quantitative' : 'Writing'}
              {sectionComplete.has(sec) && <span className="ml-1 text-green-500">✓</span>}
            </button>
          ))}
        </div>

        {section !== 'writing' && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-3">Questions</div>
            <div className="grid grid-cols-4 gap-1.5">
              {currentQuestions.map((q, i) => {
                const status = getStatus(q.id, i, section);
                return (
                  <button
                    key={q.id}
                    onClick={() => setQIndex(i)}
                    className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                      i === qIndex
                        ? 'bg-indigo-600 text-white'
                        : status === 'answered'
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : status === 'flagged'
                        ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-100 border border-green-300" />
                Answered
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300" />
                Flagged
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-slate-100 border border-slate-300" />
                Unanswered
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-sm font-semibold text-slate-900">{sectionLabel}</h1>
            {typeLabel && <p className="text-xs text-slate-500">{typeLabel}</p>}
          </div>
          <div className="flex items-center gap-3">
            {section === 'verbal' && !sectionComplete.has('verbal') && (
              <TestTimer initialSeconds={VERBAL_SECONDS} onExpire={advanceSection} />
            )}
            {section === 'quant' && !sectionComplete.has('quant') && (
              <TestTimer initialSeconds={QUANT_SECONDS} onExpire={advanceSection} />
            )}
            <span className="text-sm text-slate-500">
              {qIndex + 1} / {totalQ}
            </span>
          </div>
        </div>

        {/* Question area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto">
            {section !== 'writing' && currentQ && (
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    Q{qIndex + 1}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      currentQ.difficulty === 'easy'
                        ? 'bg-green-50 text-green-700'
                        : currentQ.difficulty === 'medium'
                        ? 'bg-yellow-50 text-yellow-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {currentQ.difficulty}
                  </span>
                </div>
                <button
                  onClick={toggleFlag}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
                    flagged.has(currentQ.id)
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'text-slate-400 hover:text-yellow-600 hover:bg-yellow-50'
                  }`}
                >
                  🚩 {flagged.has(currentQ.id) ? 'Flagged' : 'Flag for review'}
                </button>
              </div>
            )}
            {renderQuestion()}
          </div>
        </div>

        {/* Bottom nav */}
        <div className="bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
          <button
            onClick={() => setQIndex((i) => Math.max(0, i - 1))}
            disabled={qIndex === 0}
            className="px-4 py-2 text-sm border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-2">
            {qIndex < totalQ - 1 ? (
              <button
                onClick={() => setQIndex((i) => i + 1)}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={advanceSection}
                className="px-5 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {section === 'writing' ? (
                  submitting ? 'Submitting…' : 'Submit Test'
                ) : (
                  `Finish ${sectionLabel} →`
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
