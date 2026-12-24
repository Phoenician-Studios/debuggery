import { vi } from 'vitest';
import { playSchema, type Play } from '../../../shared/plays.ts';

/** Stands in for the network, and lists the plays the site has sent since. */
export function countedPlays(): Play[] {
  const plays: Play[] = [];
  vi.stubGlobal('fetch', (path: string, init: RequestInit) => {
    if (path === '/api/plays') plays.push(playSchema.parse(JSON.parse(String(init.body))));
    return Promise.resolve(new Response(null, { status: 204 }));
  });
  return plays;
}
