'use client';

import type { SingleQuestion as Q } from '@/lib/types';

type Props = {
  question: Q;
  answer: string | null;
  onChange: (val: string) => void;
  showResult?: boolean;
};

export default function SingleQuestion({ question, answer, onChange, showResult }: Props) {
  return (
    <div className="space-y-5">
      {question.stimulus && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {question.stimulus}
        </div>
      )}
      <p className="font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
        {question.question}
      </p>
      <div className="space-y-2">
        {question.options.map((opt) => {
          const letter = opt[0];
          const selected = answer === letter;
          const isCorrect = letter === question.correct;
          let cls =
            'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors w-full text-left';
          if (showResult) {
            if (isCorrect) cls += ' bg-green-50 border-green-400';
            else if (selected) cls += ' bg-red-50 border-red-400';
            else cls += ' border-slate-200 opacity-60';
          } else {
            cls += selected
              ? ' bg-indigo-50 border-indigo-400'
              : ' border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50';
          }
          return (
            <button
              key={letter}
              onClick={() => !showResult && onChange(letter)}
              className={cls}
              disabled={showResult}
            >
              <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 border-current">
                {letter}
              </span>
              <span className="text-sm text-slate-800">{opt.slice(3)}</span>
            </button>
          );
        })}
      </div>
      {showResult && question.explanation && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <span className="font-semibold">Explanation: </span>
          {question.explanation}
        </div>
      )}
    </div>
  );
}
