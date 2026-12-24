import { StrictMode } from 'react';
import { hydrateRoot, type HydrationOptions } from 'react-dom/client';
import { App } from './App.tsx';
import { loadPageFile } from './loadPageFile.ts';

/**
 * Brings a page that the build wrote to life. The text is there from the start, so it stays if the
 * files that do this don't arrive.
 */
export async function takeOver(
  root: HTMLElement,
  lessonId: string,
  options?: HydrationOptions,
): Promise<void> {
  try {
    const builtPage = await loadPageFile(`lesson.${lessonId}`, async () => {
      const { openBuiltLesson } = await import('./lessons/openBuiltLesson.tsx');
      return openBuiltLesson(lessonId);
    });
    hydrateRoot(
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
