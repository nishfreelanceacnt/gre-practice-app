'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { TIER_LABELS } from '@/lib/types';

export default function Navbar() {
  const { user, userRecord, signOut, loading } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          <span className="font-semibold text-slate-900">GRE Practice</span>
        </Link>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="w-20 h-8 bg-slate-100 rounded animate-pulse" />
          ) : user ? (
            <>
              {userRecord && (
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  {TIER_LABELS[userRecord.tier]}
                </span>
              )}
              <Link
                href="/dashboard"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Tests
              </Link>
              <Link
                href="/drills"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Drills
              </Link>
              <button
                onClick={handleSignOut}
                className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/auth?mode=signup"
                className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
