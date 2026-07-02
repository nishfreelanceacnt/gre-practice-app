'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth-context';

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'GRE Practice',
  url: 'https://grepractice.study',
  description: '100 full-length GRE practice tests with instant scoring and AI essay feedback.',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://grepractice.study/auth?mode=signup',
  },
};

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    tests: 2,
    description: 'Get started with no commitment',
    features: ['2 full-length GRE tests', 'All question types', 'Instant scoring', 'Answer explanations'],
    cta: 'Start free',
    tier: null,
    highlight: false,
  },
  {
    name: 'Starter',
    price: '$5',
    tests: 10,
    description: 'Perfect for a focused study push',
    features: ['10 full-length GRE tests', 'All question types', 'Instant scoring', 'Answer explanations', 'Progress tracking'],
    cta: 'Get Starter',
    tier: 'starter',
    highlight: false,
  },
  {
    name: 'Standard',
    price: '$10',
    tests: 30,
    description: 'Comprehensive prep for serious students',
    features: ['30 full-length GRE tests', 'All question types', 'Instant scoring', 'Answer explanations', 'Progress tracking', 'Difficulty breakdown'],
    cta: 'Get Standard',
    tier: 'standard',
    highlight: true,
  },
  {
    name: 'Full Access',
    price: '$20',
    tests: 100,
    description: 'Everything you need to ace the GRE',
    features: ['All 100 GRE tests', 'All question types', 'Instant scoring', 'Answer explanations', 'Progress tracking', 'Difficulty breakdown', 'Topic coverage'],
    cta: 'Get Full Access',
    tier: 'full',
    highlight: false,
  },
];

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  async function handlePlanClick(tier: string | null) {
    if (!tier) {
      router.push('/auth?mode=signup');
      return;
    }
    if (!user) {
      // Not logged in — send to signup, then dashboard will auto-checkout
      router.push(`/auth?mode=signup&plan=${tier}`);
      return;
    }
    // Logged in — go straight to checkout
    router.push(`/dashboard?upgrade=${tier}`);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <Navbar />

      {/* Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-indigo-500 rounded-full" />
            100 full-length GRE tests
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
            Ace the GRE with
            <br />
            <span className="text-indigo-600">real practice tests</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10">
            100 full-length practice exams with instant scoring — or drill Quant, Verbal, and
            Essays one section at a time with answers and explanations after every question.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button
              onClick={() => handlePlanClick(null)}
              className="px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-lg"
            >
              Start 2 free tests
            </button>
            <button
              onClick={() => router.push(user ? '/drills' : '/auth?mode=signup')}
              className="px-8 py-3.5 border border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold rounded-xl hover:bg-emerald-100 transition-colors text-lg"
            >
              Try free drills
            </button>
          </div>
          <p className="text-sm text-slate-400 mt-4">
            Free to start · no credit card · AI essay grading included
          </p>
        </div>
      </section>

      {/* What's included */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
            Built to match the real GRE
          </h2>
          <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">
            Every test covers all three sections with the exact question types you'll see on exam day.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Verbal Reasoning',
                color: 'bg-violet-50 border-violet-200',
                accent: 'text-violet-700',
                icon: '📚',
                items: ['Reading Comprehension', 'Text Completion', 'Sentence Equivalence'],
                count: '15 questions',
              },
              {
                title: 'Quantitative Reasoning',
                color: 'bg-blue-50 border-blue-200',
                accent: 'text-blue-700',
                icon: '📐',
                items: ['Problem Solving', 'Multiple Select', 'Quantitative Comparison', 'Numeric Entry'],
                count: '15 questions',
              },
              {
                title: 'Analytical Writing',
                color: 'bg-emerald-50 border-emerald-200',
                accent: 'text-emerald-700',
                icon: '✍️',
                items: ['Issue Task (AI scored)', 'Argument Task (AI scored)'],
                count: '2 prompts',
              },
            ].map((s) => (
              <div key={s.title} className={`rounded-xl border p-6 ${s.color}`}>
                <div className="text-3xl mb-3">{s.icon}</div>
                <h3 className={`text-lg font-semibold mb-1 ${s.accent}`}>{s.title}</h3>
                <p className="text-sm text-slate-500 mb-4">{s.count} per test</p>
                <ul className="space-y-1.5">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-slate-700">
                      <span className={`text-xs font-bold ${s.accent}`}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Drills */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide mb-2">
                New — Drill Practice
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Not ready for a full test? Drill one section at a time.
              </h2>
              <p className="text-slate-600 text-sm max-w-xl">
                Quick, focused sessions on just Quant, just Verbal, or just Essays — pick your
                difficulty, practice timed or untimed, and get instant answers with explanations
                after every question. Your first 10 questions per section are free.
              </p>
            </div>
            <button
              onClick={() => router.push(user ? '/drills' : '/auth?mode=signup')}
              className="shrink-0 px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors text-sm"
            >
              Try free drills →
            </button>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
            Simple, one-time pricing
          </h2>
          <p className="text-slate-500 text-center mb-3 max-w-xl mx-auto">
            No subscriptions. Pay once, use forever.
          </p>
          <p className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-sm font-medium px-3 py-1 rounded-full">
              ✓ 7-day money-back guarantee
            </span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 flex flex-col ${
                  plan.highlight
                    ? 'bg-indigo-600 text-white shadow-xl ring-4 ring-indigo-200'
                    : 'bg-white border border-slate-200'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                      Most popular
                    </span>
                  </div>
                )}
                <div className="mb-4">
                  <h3 className={`font-semibold text-lg ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1 my-2">
                    <span className={`text-4xl font-bold ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm ${plan.highlight ? 'text-indigo-200' : 'text-slate-400'}`}>
                      one-time
                    </span>
                  </div>
                  <p className={`text-sm ${plan.highlight ? 'text-indigo-200' : 'text-slate-500'}`}>
                    {plan.description}
                  </p>
                </div>
                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-sm ${plan.highlight ? 'text-indigo-100' : 'text-slate-600'}`}>
                      <span className={`font-bold mt-0.5 ${plan.highlight ? 'text-indigo-300' : 'text-indigo-500'}`}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handlePlanClick(plan.tier)}
                  disabled={loading}
                  className={`block w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 ${
                    plan.highlight
                      ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>

          {/* Drill packs */}
          <div className="mt-20 pt-14 border-t border-slate-100">
            <div className="text-center mb-10">
              <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-3">
                Section practice
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Drill packs</h3>
              <p className="text-slate-500 text-sm max-w-xl mx-auto">
                Practice one section at a time with instant feedback after every question. Sold
                separately — only pay for what you need.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Quant Drills',
                  icon: '📐',
                  from: '$5',
                  accent: 'text-blue-700',
                  bar: 'bg-blue-500',
                  btn: 'bg-blue-600 hover:bg-blue-700',
                  items: [['100 questions', '$5'], ['200 questions', '$7'], ['500 questions', '$10']],
                  features: ['All four question types', 'Choose your difficulty mix', 'Timed or untimed', 'Unlimited revisits'],
                },
                {
                  title: 'Verbal Drills',
                  icon: '📚',
                  from: '$5',
                  accent: 'text-violet-700',
                  bar: 'bg-violet-500',
                  btn: 'bg-violet-600 hover:bg-violet-700',
                  items: [['100 questions', '$5'], ['200 questions', '$7'], ['500 questions', '$10']],
                  features: ['Reading comprehension', 'Text completion', 'Sentence equivalence', 'Unlimited revisits'],
                },
                {
                  title: 'Essay Grading',
                  icon: '✍️',
                  from: '$5',
                  accent: 'text-emerald-700',
                  bar: 'bg-emerald-500',
                  btn: 'bg-emerald-600 hover:bg-emerald-700',
                  items: [['10 essays graded', '$5'], ['50 essays graded', '$10']],
                  features: ['Official 0–6 GRE rubric', 'Written AI feedback', 'Issue & Argument tasks', 'Optional 30-min timer'],
                },
              ].map((pack) => (
                <div
                  key={pack.title}
                  className="relative rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`h-1.5 ${pack.bar}`} />
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{pack.icon}</span>
                      <h4 className={`font-semibold text-lg ${pack.accent}`}>{pack.title}</h4>
                    </div>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-3xl font-bold text-slate-900">{pack.from}</span>
                      <span className="text-sm text-slate-400">from · one-time</span>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-100 divide-y divide-slate-100 mb-4">
                      {pack.items.map(([label, price], i) => (
                        <div key={label} className="flex items-center justify-between px-3 py-2 text-sm">
                          <span className="text-slate-700">
                            {label}
                            {i === pack.items.length - 1 && (
                              <span className="ml-2 text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                Best value
                              </span>
                            )}
                          </span>
                          <span className={`font-bold ${pack.accent}`}>{price}</span>
                        </div>
                      ))}
                    </div>
                    <ul className="space-y-1.5 mb-6 flex-1">
                      {pack.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                          <span className={`font-bold mt-0.5 ${pack.accent}`}>✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => router.push(user ? '/drills' : '/auth?mode=signup')}
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white transition-colors ${pack.btn}`}
                    >
                      Try free first →
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400 mt-6">
              10 free questions per section and 1 free essay grading for every account · upgrading
              a pack? You only pay the difference.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-xs">G</span>
              </div>
              <span className="text-sm font-medium text-slate-700">GRE Practice</span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/free-gre-practice-test" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Free GRE Practice Test</Link>
              <Link href="/gre-verbal-practice" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">GRE Verbal Practice</Link>
              <Link href="/gre-quantitative-practice" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">GRE Quantitative Practice</Link>
              <Link href="/gre-essay-grader" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">GRE Essay Grader</Link>
              <a href="#pricing" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Pricing</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-sm text-slate-400">© 2026 GRE Practice. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="/terms" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Terms</Link>
              <Link href="/privacy" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Privacy</Link>
              <Link href="/refund-policy" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Refunds</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
