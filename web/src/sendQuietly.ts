/** Tells the API something nobody is waiting for. The page never hears whether it worked. */
export async function sendQuietly(path: string, body: unknown): Promise<void> {
  // Our own checks drive a browser, and they aren't visitors.
  if (navigator.webdriver) return;
  try {
    await fetch(path, {
      method: 'POST',
      body: JSON.stringify(body),
      // None of this is about anyone, so the API doesn't get to see who is signed in.
      credentials: 'omit',
      // Somebody may leave right after.
      keepalive: true,
    });
  } catch {
    // Blocked or offline. It goes uncounted, and the page is none the worse.
  }
}
