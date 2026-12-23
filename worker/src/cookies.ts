/**
 * The `__Host-` prefix makes browsers tie a cookie to this exact address, so one from
 * dev.debuggery.io never reaches debuggery.io.
 */
export const cookieNames = {
  session: '__Host-session',
  signIn: '__Host-sign-in',
} as const;

type CookieName = (typeof cookieNames)[keyof typeof cookieNames];

export function readCookie(request: Request, name: CookieName): string | null {
  const pairs = (request.headers.get('Cookie') ?? '').split(';');
  for (const pair of pairs) {
    const split = pair.indexOf('=');
    if (split !== -1 && pair.slice(0, split).trim() === name) return pair.slice(split + 1).trim();
  }
  return null;
}

/** A cookie that scripts can't read and other sites can't send with a form or a fetch. */
export function setCookie(name: CookieName, value: string, maxAgeSeconds: number): string {
  return `${name}=${value}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=Lax`;
}

export function clearCookie(name: CookieName): string {
  return setCookie(name, '', 0);
}
