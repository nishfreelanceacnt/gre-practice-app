import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Free GRE Practice Test – 2 Full-Length Exams, No Credit Card',
  description:
    'Take 2 free full-length GRE practice tests instantly. Covers Verbal Reasoning, Quantitative Reasoning, and Analytical Writing with instant scoring and answer explanations.',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'Free GRE Practice Tests',
  description:
    'Two free full-length GRE practice tests with instant scoring, AI essay feedback, and detailed explanations.',
  provider: { '@type': 'Organization', name: 'GRE Practice', url: 'https://grepractice.study' },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

const FAQ = [
  {
    q: 'Are the free GRE practice tests really free?',
    a: 'Yes. You get 2 complete, full-length GRE practice tests at no cost. No credit card required — just create a free account.',
  },
  {
    q: 'What does each practice test include?',
    a: 'Each test mirrors the real GRE: 15 Verbal Reasoning questions (Reading Comprehension, Text Completion, Sentence Equivalence), 15 Quantitative Reasoning questions (Problem Solving, Quantitative Comparison, Multiple Select, Numeric Entry), and 2 Analytical Writing prompts (Issue and Argument tasks).',
  },
  {
    q: 'How is the Analytical Writing section scored?',
    a: 'Your essays are scored instantly by AI using the official GRE 0–6 rubric, with detailed written feedback explaining your score.',
  },
  {
    q: 'How are Verbal and Quantitative scores reported?',
    a: 'Scores are reported on the official 130–170 scale, matching exactly how the real GRE is scored.',
  },
  {
    q: 'Can I review my answers after the test?',
    a: 'Yes. After submitting you get a full answer review showing which questions you got right and wrong, the correct answers, and detailed explanations for every question.',
  },
];

export default function FreeGREPracticePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQ.map(({ q, a }) => ({
              '@type': 'Question',
              name: q,
              acceptedAnswer: { '@type': 'Answer', text: a },
            })),
          }),
        }}
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          {/* Hero */}
          <section className="bg-white border-b border-slate-200 py-20">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                No credit card required
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
                Free GRE Practice Test
              </h1>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-8">
                Get 2 complete, full-length GRE practice tests free. Real question types, instant
                scoring on the official 130–170 scale, and AI-powered essay feedback.
              </p>
              <Link
                href="/auth?mode=signup"
                className="inline-block px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-lg"
              >
                Start your free tests →
              </Link>
            </div>
          </section>

          {/* What's included */}
          <section className="py-16 bg-slate-50">
            <div className="max-w-4xl mx-auto px-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
                What's included in the free GRE practice tests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Verbal Reasoning',
                    count: '15 questions',
                    items: ['Reading Comprehension', 'Text Completion', 'Sentence Equivalence'],
                    color: 'bg-violet-50 border-violet-200 text-violet-700',
                  },
                  {
                    title: 'Quantitative Reasoning',
                    count: '15 questions',
                    items: ['Problem Solving', 'Quantitative Comparison', 'Multiple Select', 'Numeric Entry'],
                    color: 'bg-blue-50 border-blue-200 text-blue-700',
                  },
                  {
                    title: 'Analytical Writing',
                    count: '2 prompts',
                    items: ['Issue Task', 'Argument Task', 'AI scored 0–6', 'Written feedback'],
                    color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
                  },
                ].map((s) => (
                  <div key={s.title} className={`rounded-xl border p-5 ${s.color.split(' ').slice(0, 2).join(' ')}`}>
                    <h3 className={`font-semibold mb-1 ${s.color.split(' ')[2]}`}>{s.title}</h3>
                    <p className="text-xs text-slate-500 mb-3">{s.count} per test</p>
                    <ul className="space-y-1">
                      {s.items.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm text-slate-700">
                          <span className={`text-xs font-bold ${s.color.split(' ')[2]}`}>✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-16 bg-white">
            <div className="max-w-3xl mx-auto px-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                {FAQ.map(({ q, a }) => (
                  <div key={q} className="border border-slate-200 rounded-xl p-5">
                    <h3 className="font-semibold text-slate-900 mb-2">{q}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="py-16 bg-indigo-600">
            <div className="max-w-2xl mx-auto px-4 text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Ready to start practicing?</h2>
              <p className="text-indigo-200 mb-8">
                Create a free account and take your first full-length GRE practice test in minutes.
              </p>
              <Link
                href="/auth?mode=signup"
                className="inline-block px-8 py-3.5 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors text-lg"
              >
                Get 2 free tests →
              </Link>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
