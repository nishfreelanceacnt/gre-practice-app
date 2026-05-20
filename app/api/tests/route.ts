import { NextResponse } from 'next/server';
import { getTestIndex } from '@/lib/test-data';

export const dynamic = 'force-dynamic';

export function GET() {
  try {
    const tests = getTestIndex();
    return NextResponse.json({ tests });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to load tests' }, { status: 500 });
  }
}
