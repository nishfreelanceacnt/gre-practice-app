export type Difficulty = 'easy' | 'medium' | 'hard';

// --- Verbal question types ---
export type ReadingQuestion = {
  id: string;
  type: 'reading';
  stimulus: string;
  question: string;
  options: string[];
  correct: string;
  difficulty: Difficulty;
  explanation?: string;
};

export type TextCompletionQuestion = {
  id: string;
  type: 'text_completion';
  stimulus: string;
  options: string[];
  correct: string | string[];
  difficulty: Difficulty;
  explanation?: string;
  // Set by the server on sanitized (in-progress) payloads so the UI can
  // render the right number of blanks without seeing `correct`.
  blanks?: number;
};

export type SentenceEquivalenceQuestion = {
  id: string;
  type: 'sentence_equivalence';
  stimulus: string;
  options: string[];
  correct: string[];
  difficulty: Difficulty;
  explanation?: string;
};

export type VerbalQuestion =
  | ReadingQuestion
  | TextCompletionQuestion
  | SentenceEquivalenceQuestion;

// --- Quant question types ---
export type SingleQuestion = {
  id: string;
  type: 'single';
  stimulus?: string;
  question: string;
  options: string[];
  correct: string;
  difficulty: Difficulty;
  explanation?: string;
};

export type MultiQuestion = {
  id: string;
  type: 'multi';
  stimulus?: string;
  question: string;
  options: string[];
  correct: string[];
  difficulty: Difficulty;
  explanation?: string;
};

export type QuantCompareQuestion = {
  id: string;
  type: 'quant_compare';
  question: string;
  options: string[];
  correct: string;
  difficulty: Difficulty;
  explanation?: string;
};

export type NumericQuestion = {
  id: string;
  type: 'numeric';
  question: string;
  correct: number;
  difficulty: Difficulty;
  explanation?: string;
};

export type QuantQuestion =
  | SingleQuestion
  | MultiQuestion
  | QuantCompareQuestion
  | NumericQuestion;

// --- Writing ---
export type WritingTask = {
  id: string;
  task_type: 'issue' | 'argument';
  prompt: string;
};

// --- Full test structure ---
export type GRETest = {
  exam: string;
  version_id: string;
  meta: {
    topic_mix: string[];
    difficulty_distribution: { easy: number; medium: number; hard: number };
  };
  sections: {
    verbal: { questions: VerbalQuestion[] };
    quant: { questions: QuantQuestion[] };
    writing: { tasks: WritingTask[] };
  };
};

// --- Index / catalog ---
export type TestMeta = {
  id: number;
  filename: string;
  version_id: string;
  counts: { verbal: number; quant: number; writing: number };
  meta: {
    topic_mix: string[];
    difficulty_distribution: { easy: number; medium: number; hard: number };
  };
};

// --- User / access ---
export type UserTier = 'free' | 'starter' | 'standard' | 'full';

export const TIER_LIMITS: Record<UserTier, number> = {
  free: 2,
  starter: 10,
  standard: 30,
  full: 100,
};

export const TIER_PRICES: Record<Exclude<UserTier, 'free'>, number> = {
  starter: 5,
  standard: 10,
  full: 20,
};

export const TIER_LABELS: Record<UserTier, string> = {
  free: 'Free',
  starter: 'Starter',
  standard: 'Standard',
  full: 'Full Access',
};

export type UserRecord = {
  uid: string;
  email: string;
  displayName?: string;
  tier: UserTier;
  completedTestIds: number[];
  stripeCustomerId?: string;
  createdAt: number;
};

// --- Test attempt ---
export type SectionAnswers = Record<string, string | string[] | number>;

export type SectionScore = {
  correct: number;
  total: number;
  scaled: number;
};

export type WritingScore = {
  taskId: string;
  task_type: 'issue' | 'argument';
  score: number;       // 0–6
  feedback: string;
};

export type AttemptScore = {
  verbal: SectionScore;
  quant: SectionScore;
  writing?: WritingScore[];
};

export type TestAttempt = {
  id: string;
  uid: string;
  testId: number;
  filename: string;
  startedAt: number;
  completedAt?: number;
  verbalAnswers: SectionAnswers;
  quantAnswers: SectionAnswers;
  writingAnswers: Record<string, string>;
  score?: AttemptScore;
};
