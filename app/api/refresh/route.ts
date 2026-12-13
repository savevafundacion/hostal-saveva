import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { ROOMLEO_TAG, roomleoAnswers } from '@/lib/roomleo';

/**
 * Roomleo calls this when SAVEVA saves a change, so the next visit shows it.
 *
 * Open to anyone on purpose: all it can cause is one more read of public details. Roomleo is asked
 * first, so a working page is never dropped while a new one cannot be made; Roomleo tries again.
 */
export async function POST() {
  if (!(await roomleoAnswers())) return NextResponse.json({ refreshed: false }, { status: 503 });

  revalidateTag(ROOMLEO_TAG);
  return NextResponse.json({ refreshed: true });
}
