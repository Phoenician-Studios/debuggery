/**
 * Tells the API something nobody is waiting for. The page never hears whether it worked. Whoever is
 * signed in stays out of it with the credentials `omit`.
 */
export async function sendQuietly(
  path: string,
  body: unknown,
  credentials: 'omit' | 'same-origin',
): Promise<void> {
  // Our own checks drive a browser, and they aren't visitors.
  if (navigator.webdriver) return;
  try {
    await fetch(path, {
      method: 'POST',
      body: JSON.stringify(body),
      credentials,
      // Somebody may leave right after.
      keepalive: true,
    });
  } catch {
    // Blocked or offline. It goes uncounted, and the page is none the worse.
  }
}
