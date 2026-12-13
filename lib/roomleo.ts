import 'server-only';
import { builtIn, siteFrom, type Site } from './site';

const PROPERTY_URL = `${process.env.ROOMLEO_API_URL ?? 'https://api.roomleo.com/api/v1'}/public/properties/hostal-saveva`;

/** Names our copy of SAVEVA's details, so /api/refresh can drop it. */
export const ROOMLEO_TAG = 'roomleo';

const isAnswer = (response: Response) => response.ok || response.status === 404;

async function read(): Promise<Response> {
  const response = await fetch(PROPERTY_URL, {
    next: { revalidate: 3600, tags: [ROOMLEO_TAG] },
    // Also keeps React from answering the second try with the first one's result.
    signal: AbortSignal.timeout(8000),
  });
  if (!isAnswer(response)) throw new Error(`Roomleo answered ${response.status}`);
  return response;
}

/**
 * SAVEVA's details from Roomleo. Saving there calls /api/refresh, which drops this copy at once;
 * the hour is for a call that got lost.
 */
export async function getSite(): Promise<Site> {
  try {
    // Asked twice, so a server that is just restarting does not count as down.
    const response = await read().catch(() => new Promise((wait) => setTimeout(wait, 1500)).then(read));
    return response.ok ? siteFrom(await response.json()) : builtIn;
  } catch (error) {
    // A live site keeps the last good page when this throws. A build has none, and must not fail.
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
    console.warn('Roomleo could not be reached; building with the built-in words and photos.', error);
    return builtIn;
  }
}

/** True when Roomleo can supply the details right now. */
export async function roomleoAnswers(): Promise<boolean> {
  const response = await fetch(PROPERTY_URL, { cache: 'no-store' }).catch(() => null);
  return response !== null && isAnswer(response);
}
