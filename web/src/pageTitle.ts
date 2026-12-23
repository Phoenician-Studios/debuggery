import { useEffect } from 'react';

const siteName = 'Debuggery';

/** Names the browser tab and its place in the history. Without a page name, it's just the site's. */
export function setPageTitle(pageName?: string | null): void {
  document.title = pageName ? `${pageName} · ${siteName}` : siteName;
}

/** For screens that don't use `usePageHeading`, which already names the tab after the heading. */
export function usePageTitle(pageName?: string): void {
  useEffect(() => setPageTitle(pageName), [pageName]);
}
