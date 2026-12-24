import { redact } from './redact.ts';

export interface Partner {
  name: string;
  url: string;
  token: string;
  /** Some partners want the token in a header of their own. */
  tokenHeader?: string;
}

export interface Services {
  send(url: string, headers: Record<string, string>): Promise<{ status: number }>;
  logError(message: string, details: unknown): void;
}

/** Asks a partner how much they have in stock. Returns whether that worked. */
export async function syncStock(partner: Partner, { send, logError }: Services): Promise<boolean> {
  const headers = {
    Accept: 'application/json',
    [partner.tokenHeader ?? 'Authorization']: partner.tokenHeader
      ? partner.token
      : `Bearer ${partner.token}`,
  };
  const { status } = await send(partner.url, headers);
  if (status === 200) return true;

  // Everything we sent, so that whoever is on call can try it again.
  logError('stock sync failed', redact({ partner, status, headers }));
  return false;
}
