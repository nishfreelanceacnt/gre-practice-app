import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'GRE Quantitative Practice – Problem Solving, Quant Comparison & More',
  description:
    'Practice all GRE Quantitative Reasoning question types: Problem Solving, Quantitative Comparison, Multiple Select, and Numeric Entry. Full-length tests with instant scoring.',
};

const QUESTION_TYPES = [
  {
    name: 'Quantitative Comparison',
    description:
      'Two quantities (A and B) are presented and you determine which is greater, whether they are equal, or whether the relationship cannot be determined. These questions test your ability to reason about mathematical relationships without always calculating exact values.',
    tips: [
      'Try plugging in simple numbers (0, 1, −1, fractions) to test the relationship',
      'If the relationship changes depending on the value, the answer is "cannot be determined"',
      'Look for algebraic manipulations that make the comparison obvious without calculating',
      'Geometric figures may not be drawn to scale — rely on the given information only',
    ],
  },
  {
    name: 'Problem Solving (Multiple Choice)',
    description:
      'Standard multiple-choice questions covering arithmetic, algebra, geometry, and data analysis. You select exactly one correct answer from five choices.',
    tips: [
      'Backsolve when the answer choices are numbers — plug them into the problem',
      'Estimate when the answer choices are far apart to eliminate obvious wrong answers',
      'Draw diagrams for geometry problems even when none is provided',
      'Check your units — a common source of errors on word problems',
    ],
  },
  {
    name: 'Multiple Select',
    description:
      'Similar to problem solving but you select all correct answers from a list. There may be one, some, or all correct answers — partial credit is not given.',
    tips: [
      'Evaluate each answer choice independently — do not assume exactly one is correct',
      'Work systematically through each choice rather than guessing which ones apply',
      'These often involve inequalities or ranges — test boundary values',
      'You must select all correct choices and only correct choices to get credit',
    ],
  },
  {
    name: 'Numeric Entry',
    description:
      'You type in the exact numerical answer — no answer choices are provided. Answers may be integers, decimals, or fractions entered in a split box.',
    tips: [
      'Read the question carefully for units and whether a fraction or decimal is expected',
      'Double-check your arithmetic — there are no choices to catch obvious errors',
      'For fractions, enter the numerator and denominator separately',
      'These questions often test whether you can set up and solve a problem from scratch',
    ],
  },
];

export default function GREQuantPracticePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-slate-200 py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full" />
              Quantitative Reasoning
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
              GRE Quantitative Practice
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-8">
              Practice all four GRE Quantitative question types with 100 full-length tests — 15
              Quant questions per test, scored on the official 130–170 scale.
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
              GRE Quantitative question types
            </h2>
            <p className="text-slate-500 text-center mb-10 max-w-xl mx-auto">
              Every practice test includes all four question types in realistic proportions.
            </p>
            <div className="space-y-6">
              {QUESTION_TYPES.map((qt) => (
                <div key={qt.name} className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="text-lg font-semibold text-blue-700 mb-2">{qt.name}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">{qt.description}</p>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Tips</h4>
                  <ul className="space-y-1">
                    {qt.tips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2 text-sm text-slate-600">
                        <span className="text-blue-500 font-bold mt-0.5">✓</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Topics covered */}
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Topics covered</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                'Arithmetic', 'Algebra', 'Geometry', 'Data Analysis',
                'Number Properties', 'Word Problems', 'Coordinate Geometry', 'Statistics',
                'Probability', 'Percentages', 'Ratios & Proportions', 'Functions',
              ].map((topic) => (
                <div
                  key={topic}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 text-center"
                >
                  {topic}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scoring */}
        <section className="py-16 bg-slate-50">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">
              How GRE Quantitative is scored
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              {[
                { label: 'Score range', value: '130–170', sub: 'in 1-point increments' },
                { label: 'Average score', value: '153', sub: 'for GRE test-takers' },
                { label: 'Questions per section', value: '27', sub: 'across two sections on the real GRE' },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-6">
                  <p className="text-sm text-slate-500 mb-1">{s.label}</p>
                  <p className="text-4xl font-bold text-indigo-600">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Drills callout */}
        <section className="py-14 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-7 flex flex-col md:flex-row items-center justify-between gap-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">
                  Prefer bite-size practice? Try Quant drills.
                </h2>
                <p className="text-sm text-slate-600">
                  Short sessions of 5–25 quant questions with an answer and explanation after
                  every one — pick your difficulty, timed at GRE pace or untimed. First 10
                  questions free.
                </p>
              </div>
              <Link
                href="/auth?mode=signup"
                className="shrink-0 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors text-sm"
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
              Practice every GRE Quantitative question type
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
