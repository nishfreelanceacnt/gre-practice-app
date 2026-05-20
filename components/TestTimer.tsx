'use client';

import { useEffect, useState } from 'react';

type Props = {
  initialSeconds: number;
  onExpire?: () => void;
  paused?: boolean;
};

export default function TestTimer({ initialSeconds, onExpire, paused }: Props) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (paused || seconds <= 0) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(id);
          onExpire?.();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [paused, onExpire]);

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const urgent = seconds < 120;

  return (
    <div
      className={`flex items-center gap-1.5 font-mono text-sm font-semibold px-3 py-1.5 rounded-lg ${
        urgent
          ? 'bg-red-50 text-red-600 animate-pulse'
          : 'bg-slate-100 text-slate-700'
      }`}
    >
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </div>
  );
}
