'use client';

import type { SentenceEquivalenceQuestion as Q } from '@/lib/types';

type Props = {
  question: Q;
  answer: string[] | null;
  onChange: (val: string[]) => void;
  showResult?: boolean;
};

export default function SentenceEquivalenceQuestion({ question, answer, onChange, showResult }: Props) {
  const selected = answer ?? [];

  function toggle(letter: string) {
    if (showResult) return;
    if (selected.includes(letter)) {
      onChange(selected.filter((l) => l !== letter));
    } else if (selected.length < 2) {
      onChange([...selected, letter]);
    } else {
      // Replace oldest selection
      onChange([selected[1], letter]);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
          Select TWO words that best complete the sentence
        </p>
        <p className="font-medium text-slate-900 leading-relaxed">{question.stimulus}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {question.options.map((opt) => {
          const letter = opt[0];
          const isSelected = selected.includes(letter);
          const isCorrect = (question.correct ?? []).includes(letter);
          let cls =
            'flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors text-left';
          if (showResult) {
            if (isCorrect) cls += ' bg-green-50 border-green-400';
            else if (isSelected) cls += ' bg-red-50 border-red-400';
            else cls += ' border-slate-200 opacity-60';
          } else {
            cls += isSelected
              ? ' bg-indigo-50 border-indigo-400'
              : ' border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50';
          }
          return (
            <button key={letter} onClick={() => toggle(letter)} className={cls} disabled={showResult}>
              <span className="w-5 h-5 rounded border-2 flex items-center justify-center text-xs font-bold shrink-0 border-current">
                {isSelected ? '✓' : letter}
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
