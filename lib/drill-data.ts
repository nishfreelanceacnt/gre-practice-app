import fs from 'fs';
import path from 'path';
import type { QuantQuestion, VerbalQuestion, WritingTask, DrillSection, DifficultyMix } from './types';

const DRILL_DIR = path.join(process.cwd(), 'data', 'drills');

export type DrillQuestion = (QuantQuestion | VerbalQuestion) & { _hash?: string };
export type DrillEssayTask = WritingTask & { _hash?: string };

const cache: Record<string, unknown[]> = {};

function loadBank<T>(name: string): T[] {
  if (cache[name]) return cache[name] as T[];
  const file = path.join(DRILL_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return [];
  const data = JSON.parse(fs.readFileSync(file, 'utf-8')) as T[];
  cache[name] = data;
  return data;
}

export function getDrillBank(section: DrillSection): DrillQuestion[] {
  return loadBank<DrillQuestion>(section);
}

export function getEssayBank(): DrillEssayTask[] {
  return loadBank<DrillEssayTask>('essay');
}

export function getDrillQuestion(section: DrillSection, id: string): DrillQuestion | null {
  return getDrillBank(section).find((q) => q.id === id) ?? null;
}

export function getEssayTask(id: string): DrillEssayTask | null {
  return getEssayBank().find((t) => t.id === id) ?? null;
}

// Strip answers/explanations before sending to the browser.
export function sanitizeDrillQuestion(q: DrillQuestion): DrillQuestion {
  const { correct, explanation: _e, _hash: _h, ...rest } = q as DrillQuestion & {
    correct?: unknown; explanation?: string;
  };
  if (q.type === 'text_completion') {
    return { ...rest, blanks: Array.isArray(correct) ? correct.length : 1 } as DrillQuestion;
  }
  return rest as DrillQuestion;
}

// Deterministic shuffle so a given user always sees the bank in the same
// order — their "unlocked pool" is stable across sessions.
function seededOrder<T>(items: T[], seed: string): T[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return items
    .map((item, i) => {
      let x = (h ^ (i * 2654435761)) >>> 0;
      x = ((x >>> 16) ^ x) * 0x45d9f3b; x = ((x >>> 16) ^ x) >>> 0;
      return { item, sort: x };
    })
    .sort((a, b) => a.sort - b.sort)
    .map((e) => e.item);
}

/**
 * Pick a session's worth of questions for a user.
 * - Unseen questions come first (subject to remaining unlock quota).
 * - When quota is exhausted (or everything unlocked has been seen), serve
 *   revisits — previously wrong answers first.
 */
export function pickSessionQuestions(opts: {
  section: DrillSection;
  uid: string;
  count: number;
  mix: DifficultyMix;
  seenIds: Set<string>;
  wrongIds: Set<string>;
  remainingNew: number; // how many not-yet-seen questions the user may still unlock
}): { questions: DrillQuestion[]; newIds: string[] } {
  const { section, uid, count, mix, seenIds, wrongIds, remainingNew } = opts;
  const bank = seededOrder(getDrillBank(section), uid);

  const perDifficulty: Record<'easy' | 'medium' | 'hard', number> = {
    easy: Math.round((mix.easy / 100) * count),
    medium: Math.round((mix.medium / 100) * count),
    hard: 0,
  };
  perDifficulty.hard = Math.max(0, count - perDifficulty.easy - perDifficulty.medium);

  const chosen: DrillQuestion[] = [];
  const newIds: string[] = [];
  let newBudget = remainingNew;

  for (const diff of ['easy', 'medium', 'hard'] as const) {
    let need = perDifficulty[diff];
    if (need <= 0) continue;
    const pool = bank.filter((q) => q.difficulty === diff);

    // 1. previously-wrong revisits
    for (const q of pool) {
      if (need <= 0) break;
      if (wrongIds.has(q.id)) { chosen.push(q); need--; }
    }
    // 2. unseen (consumes unlock quota)
    for (const q of pool) {
      if (need <= 0 || newBudget <= 0) break;
      if (!seenIds.has(q.id) && !chosen.includes(q)) {
        chosen.push(q); newIds.push(q.id); need--; newBudget--;
      }
    }
    // 3. any other seen question (revisit correct ones)
    for (const q of pool) {
      if (need <= 0) break;
      if (seenIds.has(q.id) && !chosen.includes(q)) { chosen.push(q); need--; }
    }
  }

  // Top up from any difficulty if a bucket ran dry
  if (chosen.length < count) {
    for (const q of bank) {
      if (chosen.length >= count) break;
      if (chosen.includes(q)) continue;
      if (wrongIds.has(q.id) || seenIds.has(q.id)) { chosen.push(q); continue; }
      if (newBudget > 0) { chosen.push(q); newIds.push(q.id); newBudget--; }
    }
  }

  return { questions: chosen.slice(0, count), newIds };
}
