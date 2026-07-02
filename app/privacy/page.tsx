import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for GRE Practice.',
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-slate-400 mb-8">Last updated: May 21, 2026</p>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">What we collect</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><span className="font-medium text-slate-800">Account data</span> — your name, email address, and login method (email/password or Google), stored via Google Firebase.</li>
              <li><span className="font-medium text-slate-800">Practice data</span> — your test answers, essays, and scores, so you can review your results.</li>
              <li><span className="font-medium text-slate-800">Payment data</span> — payments are processed by Stripe. We never see or store your card number; we store only your purchase tier and a Stripe customer reference.</li>
              <li><span className="font-medium text-slate-800">Usage data</span> — we use Google Analytics to understand how the site is used (pages visited, general location, device type).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">How we use it</h2>
            <p>
              To provide the service (scoring your tests, saving your progress, unlocking purchases),
              to improve the site, and to respond to support requests. Your essays are sent to
              OpenAI&apos;s API solely to generate your score and feedback; OpenAI does not use API
              data to train its models.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">What we don&apos;t do</h2>
            <p>
              We do not sell your personal data, send marketing emails without consent, or share
              your data with third parties except the processors named above (Firebase, Stripe,
              OpenAI, Google Analytics) as needed to run the service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Data retention and deletion</h2>
            <p>
              Your data is kept while your account is active. To delete your account and all
              associated data, email us at the address below and we will remove it within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Cookies</h2>
            <p>
              We use cookies for authentication (keeping you signed in) and analytics. You can
              block cookies in your browser, though signing in requires them.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Contact</h2>
            <p>
              Privacy questions or deletion requests: <a href="mailto:nishantmandiye@gmail.com" className="text-indigo-600 hover:underline">nishantmandiye@gmail.com</a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
