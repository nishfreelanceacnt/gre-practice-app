'use client';

import type { QuantCompareQuestion as Q } from '@/lib/types';

type Props = {
  question: Q;
  answer: string | null;
  onChange: (val: string) => void;
  showResult?: boolean;
};

const COMPARE_OPTIONS = [
  { letter: 'A', label: 'Quantity A is greater' },
  { letter: 'B', label: 'Quantity B is greater' },
  { letter: 'C', label: 'The two quantities are equal' },
  { letter: 'D', label: 'The relationship cannot be determined' },
];

export default function QuantCompareQuestion({ question, answer, onChange, showResult }: Props) {
  return (
    <div className="space-y-5">
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 whitespace-pre-wrap text-sm text-slate-800 leading-relaxed font-mono">
        {question.question}
      </div>
      <div className="space-y-2">
        {COMPARE_OPTIONS.map(({ letter, label }) => {
          const selected = answer === letter;
          const isCorrect = letter === question.correct;
          let cls =
            'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors w-full text-left';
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
              <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 border-current">
                {letter}
              </span>
              <span className="text-sm text-slate-800">{label}</span>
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
