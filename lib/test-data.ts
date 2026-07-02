import fs from 'fs';
import path from 'path';
import type { GRETest, TestMeta } from './types';
import { TIER_LIMITS } from './types';

const DATA_DIR = path.join(process.cwd(), 'data', 'tests');

let _index: TestMeta[] | null = null;

export function getTestIndex(): TestMeta[] {
  if (_index) return _index;
  const raw = fs.readFileSync(path.join(DATA_DIR, 'index.json'), 'utf-8');
  const data = JSON.parse(raw);
  _index = (data.tests as Record<string, unknown>[]).map((t, i) => ({
    id: i + 1,
    filename: t.filename as string,
    version_id: t.version_id as string,
    counts: t.counts as TestMeta['counts'],
    meta: t.meta as TestMeta['meta'],
  }));
  return _index;
}

export function getTestMeta(id: number): TestMeta | null {
  return getTestIndex().find((t) => t.id === id) ?? null;
}

export function getTest(id: number): GRETest | null {
  const meta = getTestMeta(id);
  if (!meta) return null;
  const raw = fs.readFileSync(path.join(DATA_DIR, meta.filename), 'utf-8');
  return JSON.parse(raw) as GRETest;
}

export function canAccessTest(id: number, tier: string): boolean {
  const limit = TIER_LIMITS[tier as keyof typeof TIER_LIMITS] ?? 0;
  return id <= limit;
}

// Strip answer keys and explanations before sending a test to the browser
// for taking. The full test (with answers) is only returned alongside a
// completed attempt via /api/attempts/[id].
export function sanitizeTest(test: GRETest): GRETest {
  const stripQ = <T extends { correct?: unknown; explanation?: string; type?: string }>(q: T) => {
    const { correct, explanation: _explanation, ...rest } = q;
    // Text completion needs the blank count to render, which normally comes
    // from the shape of `correct` — pass the count without the answers.
    if (q.type === 'text_completion') {
      return { ...rest, blanks: Array.isArray(correct) ? correct.length : 1 };
    }
    return rest;
  };
  return {
    ...test,
    sections: {
      verbal: { questions: test.sections.verbal.questions.map(stripQ) },
      quant: { questions: test.sections.quant.questions.map(stripQ) },
      writing: test.sections.writing,
    },
  } as GRETest;
}
