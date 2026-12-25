/**
 * Puts the component of a React example on a page in memory and uses it the way a visitor would.
 * Lessons show what this prints, and never the code that calls it.
 */
import { act, render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { note, text, type Shows } from './steps';
import { visit, type Page, type Run } from './visitor';

export { html, sent } from './steps';

interface PageFromServer extends Page {
  /** Starts React in the browser, once its script has loaded. */
  hydrate(): Promise<void>;
}

const run: Run = (action) => act(async () => void (await action()));

/** Opens a page that React renders in the browser. */
export async function open(element: ReactElement, shows: Shows = text): Promise<Page> {
  const { step, setView, page } = visit(shows, run);
  await step('Open the page', () => {
    setView(render(element, { onCaughtError: () => {} }));
  });
  return page;
}

/** Opens a page whose HTML comes from the server. React hasn't started in the browser yet. */
export async function openFromServer(element: ReactElement): Promise<PageFromServer> {
  const { step, setView, page } = visit(text, run);
  const container = document.body.appendChild(document.createElement('div'));
  await step('Open the page', () => {
    container.innerHTML = onServer(() => renderToString(element));
    note('HTML from the server', container.innerHTML);
    setView({ container, unmount: () => container.remove() });
  });
  const onRecoverableError = (error: unknown) => {
    const [message = ''] = String(error).split(' This can happen');
    note('React', message.replace(/^Error: /, ''));
  };
  return {
    ...page,
    hydrate: () =>
      step('Hydrate the page', () => hydrateRoot(container, element, { onRecoverableError })),
  };
}

/** Runs code the way a server does, where there's no window. */
function onServer<Result>(code: () => Result): Result {
  const { window } = globalThis;
  Reflect.deleteProperty(globalThis, 'window');
  try {
    return code();
  } finally {
    globalThis.window = window;
  }
}
