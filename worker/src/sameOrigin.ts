import { refusal } from './handledError.ts';

/** Refuses a request that another site made with this player's cookie. */
export function requireSameOrigin(request: Request): void {
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    throw refusal(403, 'wrong-origin', 'The request came from another site');
  }
}
