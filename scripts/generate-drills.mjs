/**
 * Drill question bank generator.
 *
 * Pipeline per question:
 *   1. GENERATE  (gpt-4o)      — write question + options + answer + explanation
 *   2. SOLVE     (gpt-4o)      — solve the question cold, with no answer shown
 *   3. ADVERSARY (gpt-4o-mini) — hunt for ambiguity / errors / broken options
 * A question is kept only if pass 2 agrees with pass 1 and pass 3 finds no
 * blocking problems. Failures are discarded, never repaired.
 *
 * Usage:
 *   node scripts/generate-drills.mjs --section quant  --difficulty hard --count 20
 *   node scripts/generate-drills.mjs --section verbal --difficulty easy --count 50
 *   node scripts/generate-drills.mjs --section essay  --count 100
 *
 * Output appends to data/drills/<section>.json (resumable — reruns top up
 * to --count validated questions for that difficulty).
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// ---------- config ----------
const ROOT = path.resolve(process.cwd());
const ENV_PATH = path.join(ROOT, '.env.local');
const OUT_DIR = path.join(ROOT, 'data', 'drills');
const TESTS_DIR = path.join(ROOT, 'data', 'tests');
const GEN_MODEL = 'gpt-4o';
const CHECK_MODEL = 'gpt-4o-mini';
const BATCH = 5;            // questions per generation call
const CONCURRENCY = 6;      // parallel pipelines

// ---------- env ----------
const env = fs.readFileSync(ENV_PATH, 'utf8');
const OPENAI_KEY = env.match(/^OPENAI_API_KEY=(.+)$/m)?.[1]?.trim();
if (!OPENAI_KEY) { console.error('OPENAI_API_KEY not found in .env.local'); process.exit(1); }

// ---------- args ----------
const args = Object.fromEntries(
  process.argv.slice(2).map((a, i, arr) =>
    a.startsWith('--') ? [a.slice(2), arr[i + 1]] : null,
  ).filter(Boolean),
);
const SECTION = args.section;               // quant | verbal | essay
const DIFFICULTY = args.difficulty ?? null; // easy | medium | hard (not used for essay)
const TARGET = parseInt(args.count ?? '10', 10);
if (!['quant', 'verbal', 'essay'].includes(SECTION)) {
  console.error('Pass --section quant|verbal|essay'); process.exit(1);
}
if (SECTION !== 'essay' && !['easy', 'medium', 'hard'].includes(DIFFICULTY)) {
  console.error('Pass --difficulty easy|medium|hard'); process.exit(1);
}

// ---------- OpenAI helper ----------
async function chat(model, messages, { json = true, retries = 3 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
        body: JSON.stringify({
          model,
          messages,
          temperature: model === GEN_MODEL ? 0.9 : 0.1,
          ...(json ? { response_format: { type: 'json_object' } } : {}),
        }),
      });
      if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const text = data.choices[0].message.content;
      return json ? JSON.parse(text) : text;
    } catch (e) {
      if (attempt === retries) throw e;
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
}

// ---------- seed examples from existing tests ----------
function loadSeedExamples() {
  const files = fs.readdirSync(TESTS_DIR).filter((f) => f.startsWith('gre_test_'));
  const pick = files.sort(() => Math.random() - 0.5).slice(0, 8);
  const out = [];
  for (const f of pick) {
    const t = JSON.parse(fs.readFileSync(path.join(TESTS_DIR, f), 'utf8'));
    const qs = SECTION === 'quant' ? t.sections.quant.questions
             : SECTION === 'verbal' ? t.sections.verbal.questions
             : t.sections.writing.tasks;
    if (qs.length) out.push(qs[Math.floor(Math.random() * qs.length)]);
  }
  return out.slice(0, 4);
}

// ---------- output handling ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
const OUT_FILE = path.join(OUT_DIR, `${SECTION}.json`);
const bank = fs.existsSync(OUT_FILE) ? JSON.parse(fs.readFileSync(OUT_FILE, 'utf8')) : [];
const seenHashes = new Set(bank.map((q) => q._hash));

function textOf(q) {
  return SECTION === 'essay' ? q.prompt : `${q.stimulus ?? ''}|${q.question ?? ''}`;
}
function hashOf(q) {
  return crypto.createHash('sha1').update(textOf(q).toLowerCase().replace(/\s+/g, ' ')).digest('hex').slice(0, 12);
}
function save() {
  fs.writeFileSync(OUT_FILE, JSON.stringify(bank, null, 1));
}

// ---------- prompts ----------
const QUANT_TYPES = 'single (5 options A-E, one correct), multi (choose all that apply, options A-F, correct is an array), quant_compare (Quantity A vs Quantity B, options are exactly: ["A) Quantity A is greater","B) Quantity B is greater","C) The two quantities are equal","D) The relationship cannot be determined"]), numeric (no options, correct is a number)';
const VERBAL_TYPES = 'reading (short passage in stimulus + question, 5 options A-E, one correct letter), text_completion (stimulus with (i) _______ style blanks, 1 blank = 5 options / 2 blanks = 6 options 3 per blank / correct is array of letters, one per blank), sentence_equivalence (single sentence with one blank, 6 options A-F, correct is array of exactly 2 letters)';

function genPrompt(examples, count) {
  if (SECTION === 'essay') {
    return `You write GRE Analytical Writing prompts. Generate ${count} NEW original prompts: half "issue" tasks (a debatable claim + instructions to take a position) and half "argument" tasks (a flawed argument passage + instructions to analyze its assumptions).

Style examples from our bank:
${JSON.stringify(examples, null, 1)}

Return JSON: {"tasks": [{"task_type": "issue"|"argument", "prompt": "..."}]}
Prompts must be self-contained, realistic, and distinct from the examples and from each other.`;
  }
  const types = SECTION === 'quant' ? QUANT_TYPES : VERBAL_TYPES;
  return `You write original GRE ${SECTION === 'quant' ? 'Quantitative Reasoning' : 'Verbal Reasoning'} practice questions at "${DIFFICULTY}" difficulty.

Difficulty calibration (be strict — mislabeled difficulty is a defect):
- easy: single concept, one step, minimal traps
- medium: two concepts combined or a common trap; requires ~1-2 minutes of real work
- hard: MUST require chaining at least two distinct concepts, contain a tempting wrong answer that a careless solver picks, and NOT be solvable with a single formula application. Think: overlapping sets with constraints, exponent/number-theory interplay, weighted-average traps, geometry requiring an auxiliary construction, counting with restrictions. A question a typical test-taker solves in under 45 seconds is NOT hard.

Question types to draw from (vary them): ${types}

Format/style examples from our existing bank (match this JSON shape EXACTLY, but write completely NEW questions — different topics, numbers, and passages):
${JSON.stringify(examples, null, 1)}

Generate ${count} questions. Every question must:
- have exactly one unambiguous correct answer (or exact set for multi/text_completion/sentence_equivalence)
- include a clear "explanation" that justifies the answer
- set "difficulty": "${DIFFICULTY}"
- options prefixed "A) ", "B) ", etc. where applicable

Return JSON: {"questions": [ ... ]}`;
}

function solvePrompt(q) {
  const clean = { ...q };
  delete clean.correct; delete clean.explanation; delete clean._hash; delete clean.id;
  return `Solve this GRE question. Work through it carefully, then answer.

${JSON.stringify(clean, null, 1)}

Return JSON: {"reasoning": "<brief work>", "answer": ...}
The "answer" field must be ONLY the option letter(s) — a single letter string like "C", or an array of letters like ["B","D"] for multi-answer questions — or a plain number for numeric-entry questions. Never return option text.`;
}

function adversaryPrompt(q) {
  return `You are reviewing a GRE practice question for defects before publication. FAIL the question if you find any of: ambiguous wording, more than one defensible answer, no correct answer among options, broken formatting, an explanation that contradicts the answer, (for numeric) an answer that isn't exactly computable, or a difficulty label that is clearly wrong — in particular, a question labeled "hard" that a typical test-taker could solve in one step or under 45 seconds must FAIL, and a question labeled "easy" that requires multi-step reasoning must FAIL.

${JSON.stringify({ ...q, _hash: undefined, id: undefined }, null, 1)}

Return JSON: {"verdict": "pass" | "fail", "problem": "<one sentence if fail, else empty>"}`;
}

// ---------- answer comparison ----------
// Map a solver answer (letter, "B) text", or full option text) to a letter.
function toLetter(x, options) {
  const s = String(x).trim();
  if (/^[A-Fa-f]$/.test(s)) return s.toUpperCase();
  if (/^[A-Fa-f]\)/.test(s)) return s.charAt(0).toUpperCase();
  if (options) {
    const hit = options.find((opt) =>
      opt.slice(3).trim().toLowerCase() === s.toLowerCase() ||
      opt.trim().toLowerCase() === s.toLowerCase(),
    );
    if (hit) return hit.charAt(0).toUpperCase();
  }
  return s.toUpperCase();
}
function normalizeAnswer(a, options) {
  if (Array.isArray(a)) return a.map((x) => toLetter(x, options)).sort().join(',');
  if (typeof a === 'number') return String(a);
  const s = String(a).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return String(parseFloat(s));
  return toLetter(s, options);
}
function answersMatch(a, b, options) {
  const na = normalizeAnswer(a, options); const nb = normalizeAnswer(b, options);
  if (na === nb) return true;
  // numeric tolerance
  const fa = parseFloat(na); const fb = parseFloat(nb);
  if (!isNaN(fa) && !isNaN(fb)) return Math.abs(fa - fb) < 0.001;
  return false;
}

// ---------- pipeline ----------
let kept = bank.filter((q) => SECTION === 'essay' || q.difficulty === DIFFICULTY).length;
let generated = 0, rejectedSolve = 0, rejectedAdversary = 0, rejectedDup = 0;

async function validateOne(q) {
  if (SECTION === 'essay') {
    const check = await chat(CHECK_MODEL, [{ role: 'user', content:
      `Review this GRE essay prompt for defects (incoherent, not debatable for issue tasks, no analyzable flaws for argument tasks, offensive content). ${JSON.stringify(q)}\nReturn JSON: {"verdict":"pass"|"fail","problem":""}` }]);
    return check.verdict === 'pass';
  }
  // Pass 2 — independent solve
  const solved = await chat(GEN_MODEL, [{ role: 'user', content: solvePrompt(q) }]);
  if (!answersMatch(solved.answer, q.correct, q.options)) { rejectedSolve++; return false; }
  // Pass 3 — adversarial review
  const adv = await chat(CHECK_MODEL, [{ role: 'user', content: adversaryPrompt(q) }]);
  if (adv.verdict !== 'pass') { rejectedAdversary++; return false; }
  return true;
}

async function run() {
  console.log(`[${SECTION}${DIFFICULTY ? '/' + DIFFICULTY : ''}] target ${TARGET}, existing ${kept}`);
  while (kept < TARGET) {
    const need = Math.min(BATCH * CONCURRENCY, (TARGET - kept) * 2); // over-generate ~2x for rejects
    const batches = Math.ceil(need / BATCH);
    const results = await Promise.all(
      Array.from({ length: batches }, async () => {
        try {
          const examples = loadSeedExamples();
          const out = await chat(GEN_MODEL, [{ role: 'user', content: genPrompt(examples, BATCH) }]);
          return out.questions ?? out.tasks ?? [];
        } catch (e) { console.error('gen batch failed:', e.message); return []; }
      }),
    );
    const candidates = results.flat();
    generated += candidates.length;

    // validate with limited concurrency
    for (let i = 0; i < candidates.length && kept < TARGET; i += CONCURRENCY) {
      const slice = candidates.slice(i, i + CONCURRENCY);
      const verdicts = await Promise.all(slice.map(async (q) => {
        try { return await validateOne(q); } catch { return false; }
      }));
      for (let j = 0; j < slice.length && kept < TARGET; j++) {
        if (!verdicts[j]) continue;
        const q = slice[j];
        const h = hashOf(q);
        if (seenHashes.has(h)) { rejectedDup++; continue; }
        seenHashes.add(h);
        const prefix = SECTION === 'essay' ? 'de' : SECTION === 'quant' ? 'dq' : 'dv';
        bank.push({ ...q, id: `${prefix}-${h}`, _hash: h, ...(SECTION !== 'essay' ? { difficulty: DIFFICULTY } : {}) });
        kept++;
      }
      save();
      process.stdout.write(`\r  kept ${kept}/${TARGET}  (generated ${generated}, solve-fail ${rejectedSolve}, adversary-fail ${rejectedAdversary}, dup ${rejectedDup})   `);
    }
  }
  console.log(`\nDone. ${OUT_FILE} now has ${bank.length} total entries.`);
}

run().catch((e) => { console.error(e); process.exit(1); });
