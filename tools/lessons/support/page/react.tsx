/**
 * Puts the component of a React example on a page in memory and uses it the way a visitor would.
 * Each step prints itself, with what the code logged and what the page shows after it. Lessons
 * show what this prints, and never the code that calls it.
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { note, stepPrinter, text, type Shows } from './steps';

export { html, sent } from './steps';

interface Page {
  click(button: string): Promise<void>;
  type(words: string, label: string): Promise<void>;
  /** Presses a letter together with Ctrl. */
  shortcut(letter: string): Promise<void>;
  /** Lets time pass, for example until a server has answered. */
  wait(ms: number): Promise<void>;
  /** Removes the component, as a router does when a visitor goes to another page. */
  leave(): Promise<void>;
}

interface PageFromServer extends Page {
  /** Starts React in the browser, once its script has loaded. */
  hydrate(): Promise<void>;
}

/** What's on the page, and how to remove it. */
interface View {
  container: HTMLElement;
  unmount(): void;
}

type Step = (name: string, action: () => unknown) => Promise<void>;

/** Before anything else, so that the promises an example makes for its page wait as well. */
const passTime = stopClock();

/** Opens a page that React renders in the browser. */
export async function open(element: ReactElement, shows: Shows = text): Promise<Page> {
  const { step, setView, page } = visit(shows);
  await step('Open the page', () => {
    setView(render(element, { onCaughtError: () => {} }));
  });
  return page;
}

/** Opens a page whose HTML comes from the server. React hasn't started in the browser yet. */
export async function openFromServer(element: ReactElement): Promise<PageFromServer> {
  const { step, setView, page } = visit(text);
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

/** What a visitor can do on a page, once `setView` has said where it is. */
function visit(shows: Shows): { step: Step; setView: (view: View) => void; page: Page } {
  let view: View | undefined;
  const print = stepPrinter(() => view && shows.lines(view.container), shows.label);
  const step: Step = (name, action) => print(name, () => act(async () => void (await action())));

  const page: Page = {
    click: (name) =>
      step(`Click "${name}"`, () => fireEvent.click(screen.getByRole('button', { name }))),
    type: (words, label) =>
      step(`Type "${words}" into "${label}"`, () =>
        fireEvent.change(screen.getByLabelText(label), { target: { value: words } }),
      ),
    shortcut: (letter) =>
      step(`Press Ctrl+${letter.toUpperCase()}`, () =>
        fireEvent.keyDown(document.activeElement ?? document.body, { key: letter, ctrlKey: true }),
      ),
    wait: (ms) =>
      print(`Wait ${ms} ms`, async () => {
        // React renders after each act, so the page has to change along the way as it would for a visitor.
        for (let passed = 0; passed < ms; passed += 10) await act(() => passTime(10));
      }),
    leave: () =>
      step('Leave the page', () => {
        view?.unmount();
        view = undefined;
      }),
  };
  return { step, setView: (next) => (view = next), page };
}
