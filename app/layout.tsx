import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { GoogleAnalytics } from '@next/third-parties/google';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://grepractice.study'),
  title: {
    default: 'GRE Practice Tests | 100 Full-Length Exams – Free to Start',
    template: '%s | GRE Practice',
  },
  description:
    'Ace the GRE with 100 full-length practice tests covering Verbal Reasoning, Quantitative Reasoning, and Analytical Writing. Start free — no credit card required.',
  keywords: [
    'GRE practice test', 'free GRE practice test', 'GRE mock test',
    'GRE verbal practice', 'GRE quantitative practice', 'GRE prep',
    'GRE analytical writing practice', 'GRE full length practice test',
  ],
  openGraph: {
    type: 'website',
    siteName: 'GRE Practice',
    title: 'GRE Practice Tests | 100 Full-Length Exams – Free to Start',
    description:
      'Ace the GRE with 100 full-length practice tests. Instant scoring, AI essay feedback, detailed explanations. Start free.',
    url: 'https://grepractice.study',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GRE Practice Tests | 100 Full-Length Exams',
    description: 'Ace the GRE with 100 full-length practice tests. Start free.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50">
        <AuthProvider>{children}</AuthProvider>
        <GoogleAnalytics gaId="G-6YD7TDY9VT" />
      </body>
    </html>
  );
}
