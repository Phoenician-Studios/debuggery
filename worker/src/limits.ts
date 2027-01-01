import { refusal } from './handledError.ts';

/** Turns down an address that keeps asking. */
export async function limitAddress(request: Request, limit: RateLimit): Promise<void> {
  if (await isAddressOver(request, limit)) {
    throw refusal(429, 'too-many', 'One address sent too many requests');
  }
}

/** Turns down an account that keeps asking, wherever it asks from. */
export async function limitAccount(playerId: number, limit: RateLimit): Promise<void> {
  if (await isOver(String(playerId), limit)) {
    throw refusal(429, 'too-many', 'One account sent too many requests');
  }
}

/** Cloudflare counts the requests from each address. We never store or log one. */
export const isAddressOver = (request: Request, limit: RateLimit) =>
  isOver(request.headers.get('CF-Connecting-IP') ?? 'unknown', limit);

async function isOver(key: string, limit: RateLimit): Promise<boolean> {
  const { success } = await limit.limit({ key });
  return !success;
}
