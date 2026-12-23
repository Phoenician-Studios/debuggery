const waits = [1_000, 3_000, 10_000];

/**
 * Asks again for the page's stylesheets if they didn't arrive. For a moment after a release, the
 * new page can be answered before its new files are everywhere, and a missing file comes back as
 * the home page, which the browser won't use as a stylesheet.
 *
 * Call it from the main script. The browser runs that once every stylesheet has loaded or failed.
 */
export function retryMissingStyles(page: Document = document): void {
  for (const link of page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    if (!hasRules(link)) retry(link, waits);
  }
}

function retry(missing: HTMLLinkElement, [wait, ...laterWaits]: readonly number[]): void {
  if (wait === undefined) return;
  setTimeout(() => {
    // A copy, because a link only downloads its file when it's added to the page.
    const link = missing.cloneNode() as HTMLLinkElement;
    const check = () => {
      if (!hasRules(link)) retry(link, laterWaits);
    };
    link.addEventListener('load', check, { once: true });
    link.addEventListener('error', check, { once: true });
    missing.replaceWith(link);
  }, wait);
}

/** A page that came in place of a stylesheet counts as loaded, but it has no rules. */
function hasRules(link: HTMLLinkElement): boolean {
  try {
    return (link.sheet?.cssRules.length ?? 0) > 0;
  } catch {
    // The browser won't show the rules of a file it couldn't download.
    return false;
  }
}
