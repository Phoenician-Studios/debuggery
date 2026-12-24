import { refusal } from './handledError.ts';

/** Turns down an address that keeps asking. Cloudflare counts them, and we never store or log one. */
export async function requireUnderLimit(request: Request, limit: RateLimit): Promise<void> {
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await limit.limit({ key: address });
  if (!success) throw refusal(429, 'too-many', 'One address sent too many requests');
}
