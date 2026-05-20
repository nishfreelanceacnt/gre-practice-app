'use client';

import type { NumericQuestion as Q } from '@/lib/types';

type Props = {
  question: Q;
  answer: number | null;
  onChange: (val: number) => void;
  showResult?: boolean;
};

export default function NumericQuestion({ question, answer, onChange, showResult }: Props) {
  return (
    <div className="space-y-5">
      <p className="font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
        {question.question}
      </p>
      <div className="flex flex-col gap-2 max-w-xs">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Enter your answer
        </label>
        <input
          type="number"
          value={answer ?? ''}
          onChange={(e) => !showResult && onChange(parseFloat(e.target.value))}
          disabled={showResult}
          placeholder="Type a number"
          className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500"
        />
      </div>
      {showResult && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Correct answer:</span>
          <span className="text-sm font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">
            {question.correct}
          </span>
          {answer !== null && (
            <span
              className={`text-sm font-medium ${
                Math.abs(answer - question.correct) < 0.001
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {Math.abs(answer - question.correct) < 0.001
                ? '✓ Correct'
                : `✗ You answered: ${answer}`}
            </span>
          )}
        </div>
      )}
      {showResult && question.explanation && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <span className="font-semibold">Explanation: </span>
          {question.explanation}
        </div>
      )}
    </div>
  );
}
