import type {
  VerbalQuestion,
  QuantQuestion,
  SectionAnswers,
  SectionScore,
  AttemptScore,
} from './types';

function normalizeAnswer(a: unknown): string[] {
  if (Array.isArray(a)) return a.map(String).sort();
  if (a === null || a === undefined) return [];
  return [String(a)];
}

export function isVerbalCorrect(q: VerbalQuestion, answer: unknown): boolean {
  if (answer === null || answer === undefined) return false;
  const correct = Array.isArray(q.correct)
    ? [...q.correct].map(String).sort()
    : [String(q.correct)];
  const given = normalizeAnswer(answer);
  return JSON.stringify(correct) === JSON.stringify(given);
}

export function isQuantCorrect(q: QuantQuestion, answer: unknown): boolean {
  if (answer === null || answer === undefined) return false;
  if (q.type === 'numeric') {
    const num = parseFloat(String(answer));
    return Math.abs(num - q.correct) < 0.001;
  }
  if (q.type === 'multi') {
    const correct = [...q.correct].map(String).sort();
    const given = normalizeAnswer(answer);
    return JSON.stringify(correct) === JSON.stringify(given);
  }
  return String(answer).toUpperCase() === String(q.correct).toUpperCase();
}

function scaledScore(correct: number, total: number): number {
  if (total === 0) return 130;
  return Math.round(130 + (correct / total) * 40);
}

export function calculateScore(
  verbalQuestions: VerbalQuestion[],
  quantQuestions: QuantQuestion[],
  verbalAnswers: SectionAnswers,
  quantAnswers: SectionAnswers,
): AttemptScore {
  let verbalCorrect = 0;
  for (const q of verbalQuestions) {
    if (isVerbalCorrect(q, verbalAnswers[q.id])) verbalCorrect++;
  }

  let quantCorrect = 0;
  for (const q of quantQuestions) {
    if (isQuantCorrect(q, quantAnswers[q.id])) quantCorrect++;
  }

  return {
    verbal: {
      correct: verbalCorrect,
      total: verbalQuestions.length,
      scaled: scaledScore(verbalCorrect, verbalQuestions.length),
    },
    quant: {
      correct: quantCorrect,
      total: quantQuestions.length,
      scaled: scaledScore(quantCorrect, quantQuestions.length),
    },
  };
}
