import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'GRE Verbal Practice – Reading Comprehension, Text Completion & More',
  description:
    'Practice all GRE Verbal Reasoning question types: Reading Comprehension, Text Completion, and Sentence Equivalence. Full-length tests with instant scoring and explanations.',
};

const QUESTION_TYPES = [
  {
    name: 'Reading Comprehension',
    description:
      'Short and long passages followed by questions testing your ability to understand, analyze, and draw inferences from written material. Passages cover topics from science, humanities, business, and social sciences.',
    tips: [
      'Read the questions before the passage to know what to look for',
      'Pay attention to the author\'s tone and purpose',
      'For inference questions, stay close to what the text actually says',
      'Eliminate answer choices that are too extreme or not supported by the passage',
    ],
  },
  {
    name: 'Text Completion',
    description:
      'Passages with one to three blanks where you select the best word or phrase to complete the meaning. One-blank questions have 5 choices; two- and three-blank questions have 3 choices each.',
    tips: [
      'Read the entire sentence before choosing — context after the blank matters as much as before',
      'Look for signal words like "however," "although," and "despite" that indicate contrast',
      'For multi-blank questions, fill in the easiest blank first',
      'Check that all your choices work together — each blank is not independent',
    ],
  },
  {
    name: 'Sentence Equivalence',
    description:
      'Single sentences with one blank where you choose two answers (from six choices) that both complete the sentence and produce sentences with equivalent meanings.',
    tips: [
      'Both answers must create sentences that mean roughly the same thing',
      'The two correct words are often synonyms, but not always — focus on meaning in context',
      'Eliminate choices that work alone but have no match among the other options',
      'Build your vocabulary — these questions test precise word knowledge',
    ],
  },
];

export default function GREVerbalPracticePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-slate-200 py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-violet-500 rounded-full" />
              Verbal Reasoning
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
              GRE Verbal Practice
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-8">
              Master all three GRE Verbal question types with 100 full-length practice tests — 15
              Verbal questions per test, scored on the official 130–170 scale.
            </p>
            <Link
              href="/auth?mode=signup"
              className="inline-block px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-lg"
            >
              Start practicing free →
            </Link>
          </div>
        </section>

        {/* Question types */}
        <section className="py-16 bg-slate-50">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">
              GRE Verbal question types
            </h2>
            <p className="text-slate-500 text-center mb-10 max-w-xl mx-auto">
              Every practice test covers all three Verbal question types in the same proportions as
              the real GRE.
            </p>
            <div className="space-y-6">
              {QUESTION_TYPES.map((qt) => (
                <div key={qt.name} className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="text-lg font-semibold text-violet-700 mb-2">{qt.name}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">{qt.description}</p>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Tips</h4>
                  <ul className="space-y-1">
                    {qt.tips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2 text-sm text-slate-600">
                        <span className="text-violet-500 font-bold mt-0.5">✓</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scoring */}
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">
              How GRE Verbal is scored
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              {[
                { label: 'Score range', value: '130–170', sub: 'in 1-point increments' },
                { label: 'Average score', value: '151', sub: 'for GRE test-takers' },
                { label: 'Questions per section', value: '27', sub: 'across two sections on the real GRE' },
              ].map((s) => (
                <div key={s.label} className="bg-slate-50 rounded-xl border border-slate-200 p-6">
                  <p className="text-sm text-slate-500 mb-1">{s.label}</p>
                  <p className="text-4xl font-bold text-indigo-600">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Drills callout */}
        <section className="py-14 bg-slate-50">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-violet-50 border border-violet-200 rounded-2xl p-7 flex flex-col md:flex-row items-center justify-between gap-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">
                  Prefer bite-size practice? Try Verbal drills.
                </h2>
                <p className="text-sm text-slate-600">
                  Short sessions of 5–25 verbal questions with an answer and explanation after
                  every one — pick your difficulty, timed or untimed. First 10 questions free.
                </p>
              </div>
              <Link
                href="/auth?mode=signup"
                className="shrink-0 px-6 py-3 bg-violet-600 text-white font-semibold rounded-xl hover:bg-violet-700 transition-colors text-sm"
              >
                Try free drills →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-indigo-600">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              Practice GRE Verbal with real question types
            </h2>
            <p className="text-indigo-200 mb-8">
              Start with 2 free full-length tests. Upgrade anytime for access to all 100.
            </p>
            <Link
              href="/auth?mode=signup"
              className="inline-block px-8 py-3.5 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors text-lg"
            >
              Get started free →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
