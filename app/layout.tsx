import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { GoogleAnalytics } from '@next/third-parties/google';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GRE Practice Tests',
  description:
    'Master the GRE with 100 full-length practice tests covering Verbal, Quantitative, and Analytical Writing.',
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
