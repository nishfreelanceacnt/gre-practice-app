import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'GRE Essay Grader – Free AI Scoring on the Official 0–6 Rubric',
  description:
    'Get your GRE Analytical Writing essays graded instantly by AI on the official 0–6 rubric, with detailed written feedback. Issue and Argument tasks. First essay graded free.',
};

const FAQ = [
  {
    q: 'How does the AI GRE essay grader work?',
    a: 'You write your essay on a real GRE-style Issue or Argument prompt (timed or untimed). Our AI evaluates it against the official GRE Analytical Writing rubric — assessing your position, reasoning, organization, examples, and language control — and returns a 0–6 score with written feedback in about 15 seconds.',
  },
  {
    q: 'Is the GRE essay grader free?',
    a: 'Your first essay is graded free when you create an account — no credit card required. After that, grading packs cost $5 for 10 essays or $10 for 50 essays.',
  },
  {
    q: 'How accurate is the AI score compared to the real GRE?',
    a: 'The grader uses the same 0–6 scale and scoring criteria as the official exam. AI scores are estimates intended for practice — most users find them within half a point of their official scores, and the written feedback shows exactly what to fix regardless of the number.',
  },
  {
    q: 'What kinds of prompts are available?',
    a: 'Both GRE task types: Analyze an Issue (take a position on a debatable claim) and Analyze an Argument (critique the reasoning in a short passage). Prompts are original and written in the style of the official pool, and you can practice with the standard 30-minute timer or untimed.',
  },
  {
    q: 'Can I see my past essays and track improvement?',
    a: 'Yes. Every graded essay is saved to your account with its score, the prompt, your response, and the feedback — so you can watch your scores climb as you practice.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'GRE Essay Grader',
  applicationCategory: 'EducationalApplication',
  description:
    'AI-powered GRE Analytical Writing essay grading on the official 0–6 rubric with written feedback.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'First essay graded free' },
  url: 'https://grepractice.study/gre-essay-grader',
};

export default function EssayGraderPage() {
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
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                First essay graded free
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-4 leading-tight">
                GRE Essay Grader
              </h1>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-8">
                Write on a real GRE-style prompt and get an instant AI score on the official 0–6
                rubric — with written feedback that tells you exactly how to improve.
              </p>
              <Link
                href="/auth?mode=signup"
                className="inline-block px-8 py-3.5 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors text-lg"
              >
                Grade my essay free →
              </Link>
              <p className="text-sm text-slate-400 mt-4">No credit card required</p>
            </div>
          </section>

          {/* How it works */}
          <section className="py-16 bg-slate-50">
            <div className="max-w-4xl mx-auto px-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-10 text-center">How it works</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { step: '1', title: 'Pick a prompt', text: 'Choose an Issue or Argument task written in the style of the official GRE pool. Write with the standard 30-minute timer, or take your time.' },
                  { step: '2', title: 'Write your essay', text: 'Draft your response right in the browser with a live word count — just like the real exam interface.' },
                  { step: '3', title: 'Get your score', text: 'In about 15 seconds you get a 0–6 score on the official rubric plus specific written feedback on your reasoning, structure, and language.' },
                ].map((s) => (
                  <div key={s.step} className="bg-white rounded-xl border border-slate-200 p-6">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-4">
                      {s.step}
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Scoring rubric */}
          <section className="py-16 bg-white">
            <div className="max-w-3xl mx-auto px-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">
                Scored on the official GRE rubric
              </h2>
              <p className="text-slate-500 text-center text-sm mb-8">
                The same 0–6 scale used by official GRE raters
              </p>
              <div className="space-y-2">
                {[
                  ['6', 'Outstanding — insightful position, compelling reasoning, superior language', 'bg-green-500'],
                  ['5', 'Strong — well-considered position, logical development, clear language', 'bg-green-400'],
                  ['4', 'Adequate — clear position, competent reasoning, acceptable clarity', 'bg-yellow-400'],
                  ['3', 'Limited — unclear position, weak development, language errors', 'bg-orange-400'],
                  ['2', 'Seriously flawed — little analysis, poor organization, frequent errors', 'bg-red-400'],
                  ['1', 'Fundamentally deficient — no coherent analysis', 'bg-red-500'],
                ].map(([score, desc, color]) => (
                  <div key={score} className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-lg px-4 py-3">
                    <span className={`w-8 h-8 rounded-lg ${color} text-white font-bold flex items-center justify-center shrink-0`}>
                      {score}
                    </span>
                    <span className="text-sm text-slate-600">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-16 bg-slate-50">
            <div className="max-w-3xl mx-auto px-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                {FAQ.map(({ q, a }) => (
                  <div key={q} className="bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="font-semibold text-slate-900 mb-2">{q}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="py-16 bg-emerald-600">
            <div className="max-w-2xl mx-auto px-4 text-center">
              <h2 className="text-2xl font-bold text-white mb-4">
                Find out your Analytical Writing score today
              </h2>
              <p className="text-emerald-100 mb-8">
                Your first essay is graded free. Packs from $5 for 10 essays after that.
              </p>
              <Link
                href="/auth?mode=signup"
                className="inline-block px-8 py-3.5 bg-white text-emerald-700 font-semibold rounded-xl hover:bg-emerald-50 transition-colors text-lg"
              >
                Grade my essay free →
              </Link>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
