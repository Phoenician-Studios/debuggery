/**
 * What a visitor can do on the page of a React or Angular example. Each step prints itself, with
 * what the code logged and what the page shows after it.
 */
import { fireEvent, screen } from '@testing-library/dom';
import { pageAfter, stepPrinter, type Shows } from './steps';

export interface Page {
  click(button: string): Promise<void>;
  type(words: string, label: string): Promise<void>;
  /** Presses a letter together with Ctrl. */
  shortcut(letter: string): Promise<void>;
  /** Lets time pass, for example until a server has answered. */
  wait(ms: number): Promise<void>;
  /** Removes the component, as a router does when a visitor goes to another page. */
  leave(): Promise<void>;
}

/** What's on the page, and how to remove it. */
interface View {
  container: HTMLElement;
  unmount(): void;
}

/** Does something and gives the framework time to update the page. */
export type Run = (action: () => unknown) => Promise<void>;

/** Before anything else, so that the promises an example makes for its page wait as well. */
export const passTime = stopClock();

/** Returns the page, and how to add steps to it. `setView` has to say where it is first. */
export function visit(shows: Shows, run: Run) {
  let view: View | undefined;
  const print = stepPrinter(
    () => view && shows.lines(view.container),
    (before, now) => pageAfter(before, now, shows.label),
  );
  const step = (name: string, action: () => unknown) => print(name, () => run(action));

  const page: Page = {
    click: (name) => step(`Click "${name}"`, () => screen.getByRole('button', { name }).click()),
    type: (words, label) =>
      step(`Type "${words}" into "${label}"`, () =>
        fireEvent.input(screen.getByLabelText(label), { target: { value: words } }),
      ),
    shortcut: (letter) =>
      step(`Press Ctrl+${letter.toUpperCase()}`, () =>
        fireEvent.keyDown(document.activeElement ?? document.body, { key: letter, ctrlKey: true }),
      ),
    wait: (ms) =>
      print(`Wait ${ms} ms`, async () => {
        // The page has to change along the way, as it would for a visitor.
        for (let passed = 0; passed < ms; passed += 10) await run(() => passTime(10));
      }),
    leave: () =>
      step('Leave the page', () => {
        view?.unmount();
        view = undefined;
      }),
  };
  return { step, setView: (next: View) => (view = next), page };
}
