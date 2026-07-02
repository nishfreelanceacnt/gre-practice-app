import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'Refund Policy for GRE Practice.',
  robots: { index: false },
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Refund Policy</h1>
        <p className="text-sm text-slate-400 mb-8">Last updated: May 21, 2026</p>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">7-day money-back guarantee</h2>
            <p>
              If you&apos;re not happy with your purchase for any reason, email us within 7 days of
              payment and we&apos;ll refund you in full — no questions asked. Refunds are issued to
              the original payment method and typically appear within 5–10 business days.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">After 7 days</h2>
            <p>
              After the 7-day window we generally don&apos;t offer refunds, since purchases are
              one-time payments for permanent access. If something went wrong — a duplicate charge,
              a technical problem that prevented you from using the tests — reach out and we&apos;ll
              make it right.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">How to request a refund</h2>
            <p>
              Email <a href="mailto:nishantmandiye@gmail.com" className="text-indigo-600 hover:underline">nishantmandiye@gmail.com</a>{' '}
              from the address on your account with the word &quot;refund&quot; in the subject line.
              That&apos;s it.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
