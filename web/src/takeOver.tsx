import { StrictMode } from 'react';
import { hydrateRoot, type HydrationOptions, type Root } from 'react-dom/client';
import { App } from './App.tsx';
import { openBuiltPage } from './openBuiltPage.ts';
import { loadPageFile } from './page-loading/loadPageFile.ts';

/**
 * Brings a page that the build wrote to life. The text is there from the start, so it stays if the
 * files that do this don't arrive. Then there's no app to give either.
 */
export async function takeOver(
  root: HTMLElement,
  address: string,
  options?: HydrationOptions,
): Promise<Root | undefined> {
  try {
    const builtPage = await loadPageFile(address, () => openBuiltPage(address));
    return hydrateRoot(
      root,
      <StrictMode>
        <App builtPage={builtPage} />
      </StrictMode>,
      options,
    );
  } catch {
    sayPartIsMissing(root);
  }
}

function sayPartIsMissing(root: HTMLElement): void {
  const notice = document.createElement('p');
  notice.className = 'notice';
  notice.setAttribute('role', 'status');
  // index.html says the same when even the main script is missing.
  notice.textContent =
    'Part of this page didn’t load. You can still read it. Reload the page to get the rest.';
  (root.querySelector('main') ?? root).prepend(notice);
}
