import { useEffect } from 'react';

const siteName = 'Debuggery';

/** What the browser tab says on a page. Without a page name, it's just the site's. */
export function fullTitle(pageName?: string | null): string {
  return pageName ? `${pageName} · ${siteName}` : siteName;
}

/** Names the browser tab and its place in the history. */
export function setPageTitle(pageName?: string | null): void {
  document.title = fullTitle(pageName);
}

/** For screens that don't use `usePageHeading`, which already names the tab after the heading. */
export function usePageTitle(pageName?: string): void {
  useEffect(() => setPageTitle(pageName), [pageName]);
}
