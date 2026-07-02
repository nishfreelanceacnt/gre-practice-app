'use client';

import type { TextCompletionQuestion as Q } from '@/lib/types';

type Props = {
  question: Q;
  answer: string | string[] | null;
  onChange: (val: string | string[]) => void;
  showResult?: boolean;
};

export default function TextCompletionQuestion({ question, answer, onChange, showResult }: Props) {
  const correctArr =
    question.correct === undefined
      ? []
      : Array.isArray(question.correct)
      ? question.correct
      : [question.correct];
  // While a test is in progress `correct` is stripped from the payload and
  // the server provides `blanks` instead; results payloads have `correct`.
  const blanksFromData = question.blanks ?? Math.max(correctArr.length, 1);
  const isMultiBlank = blanksFromData > 1;

  function getAnswer(blankIndex: number): string {
    if (Array.isArray(answer)) return answer[blankIndex] ?? '';
    return blankIndex === 0 ? (answer ?? '') : '';
  }

  function handleChange(letter: string, blankIndex: number) {
    if (showResult) return;
    if (isMultiBlank) {
      const arr = Array.isArray(answer) ? [...answer] : ['', ''];
      arr[blankIndex] = letter;
      onChange(arr);
    } else {
      onChange(letter);
    }
  }

  const blanksCount = blanksFromData;
  const optionsPerBlank = Math.floor(question.options.length / blanksCount);

  return (
    <div className="space-y-5">
      <p className="font-medium text-slate-900 leading-relaxed">{question.stimulus}</p>
      {Array.from({ length: blanksCount }).map((_, bi) => {
        const blankOpts = question.options.slice(bi * optionsPerBlank, (bi + 1) * optionsPerBlank);
        return (
          <div key={bi}>
            {isMultiBlank && (
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
                Blank {['(i)', '(ii)', '(iii)'][bi]}
              </p>
            )}
            <div className="space-y-2">
              {blankOpts.map((opt) => {
                const letter = opt[0];
                const selected = getAnswer(bi) === letter;
                const isCorrect = correctArr[bi] === letter;
                let cls =
                  'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors';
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
                    onClick={() => handleChange(letter, bi)}
                    className={cls}
                    disabled={showResult}
                  >
                    <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 border-current">
                      {letter}
                    </span>
                    <span className="text-sm text-slate-800">{opt.slice(3)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {showResult && question.explanation && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <span className="font-semibold">Explanation: </span>
          {question.explanation}
        </div>
      )}
    </div>
  );
}
