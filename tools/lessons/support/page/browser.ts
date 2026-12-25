/**
 * Uses the page of an example the way a visitor would, and measures it after each step. It runs
 * inside the page, in Chromium. Lessons show what this prints, and never the code that calls it.
 */
import { labelled, note, stepPrinter } from './steps';

export { note, sent } from './steps';

declare global {
  // The checker provides these, because a script can't move the mouse or resize a window.
  function clickOn(words: string): Promise<void>;
  function typeInto(label: string, words: string): Promise<void>;
  function pressKey(key: string): Promise<void>;
  function resizeWindow(width: number): Promise<void>;
  function accessibleTree(): Promise<readonly string[]>;
  function storeInAnotherTab(key: string, value: string): Promise<void>;
  function clearInAnotherTab(): Promise<void>;
  function countLayouts(): Promise<number>;
}

/** Reads something from the page and says what it is. */
export type Measure = () => string | Promise<string>;

const pixels = (length: number) => `${Math.round(length * 100) / 100} pixels`;

function allOf(selector: string): Element[] {
  const elements = [...document.querySelectorAll(selector)];
  if (elements.length === 0) throw new Error(`Nothing on the page matches ${selector}`);
  return elements;
}

function boxOf(selector: string): DOMRect {
  const [box] = allOf(selector).map((element) => element.getBoundingClientRect());
  return box ?? new DOMRect();
}

/** How wide an element is, with its padding and its border. */
export const width =
  (label: string, selector: string): Measure =>
  () =>
    `${label}: ${pixels(boxOf(selector).width)}`;

/** How wide everything on the page is, with what sticks out of the window. */
export const pageWidth: Measure = () =>
  `Width of the whole page: ${pixels(document.documentElement.scrollWidth)}`;

/** The rows that these elements are in, with the text and the width of each. */
export const rows =
  (selector: string): Measure =>
  () => {
    const rowAt = new Map<number, string[]>();
    for (const element of allOf(selector)) {
      const { top, width } = element.getBoundingClientRect();
      const row = rowAt.get(Math.round(top)) ?? [];
      rowAt.set(Math.round(top), [...row, `${element.textContent.trim()} (${pixels(width)})`]);
    }
    return [...rowAt.values()]
      .map((row, index) => `Row ${index + 1}: ${row.join(', ')}`)
      .join('\n  ');
  };

interface Named {
  name: string;
  selector: string;
}

/** Which of two elements a visitor sees where they overlap. */
export const inFront =
  (first: Named, second: Named): Measure =>
  () => {
    const [a, b] = [boxOf(first.selector), boxOf(second.selector)];
    const left = Math.max(a.left, b.left);
    const right = Math.min(a.right, b.right);
    const top = Math.max(a.top, b.top);
    const bottom = Math.min(a.bottom, b.bottom);
    if (left >= right || top >= bottom) {
      throw new Error(`${first.selector} and ${second.selector} don't overlap`);
    }
    const element = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    const seen = [first, second].find(({ selector }) => element?.closest(selector));
    return `In front: ${seen?.name ?? 'something else'}`;
  };

/** How far an element is from the left and the top edge of the window. */
export const place =
  (label: string, selector: string): Measure =>
  () => {
    const { left, top } = boxOf(selector);
    return `${label}: ${pixels(left)} from the left, ${pixels(top)} from the top`;
  };

/** The color of an element's text, by the name that the stylesheet uses for it. */
export const color =
  (label: string, selector: string, names: readonly string[]): Measure =>
  () => {
    const [element] = allOf(selector);
    const shown = element && getComputedStyle(element).color;
    return `${label}: ${names.find((name) => computed(name) === shown) ?? shown}`;
  };

function computed(color: string): string {
  const element = document.head.appendChild(document.createElement('i'));
  element.style.color = color;
  const value = getComputedStyle(element).color;
  element.remove();
  return value;
}

/** The words of all these elements. */
export const words =
  (label: string, selector: string): Measure =>
  () => {
    const elements = [...document.querySelectorAll<HTMLElement>(selector)];
    const texts = elements.map((element) => element.innerText.trim()).filter(Boolean);
    return `${label}: ${texts.join(', ') || '(empty)'}`;
  };

/** What a visitor has typed into a field. */
export const typed =
  (label: string, selector: string): Measure =>
  () =>
    `${label}: "${document.querySelector<HTMLInputElement>(selector)?.value}"`;

/** Which element gets what the visitor types. */
export const focus: Measure = () => {
  const element = document.activeElement;
  if (!element || element === document.body) return 'Focus: nothing';
  return `Focus: ${element.localName} "${element.ariaLabel ?? element.textContent.trim()}"`;
};

/** What the browser tells a screen reader about the page. */
export const forScreenReader: Measure = async () =>
  labelled('For a screen reader', await accessibleTree()).join('\n  ');

/** What a visitor can do on the page of an example. */
export interface BrowserPage {
  /** Clicks on the button or link with this name, or on these words. */
  click(words: string): Promise<void>;
  type(words: string, label: string): Promise<void>;
  press(key: string): Promise<void>;
  resize(width: number): Promise<void>;
  /** Anything else that happens to the page. */
  step(name: string, action: () => Promise<unknown>): Promise<void>;
}

/** Opens the page. An example whose result depends on the width of the window says how wide it is. */
export async function open(
  measures: readonly Measure[],
  windowWidth?: number,
): Promise<BrowserPage> {
  const print = stepPrinter(() => Promise.all(measures.map((measure) => measure())), whatChanged);
  const step = (name: string, action: () => Promise<unknown>) =>
    print(name, async () => {
      await action();
      // Some of what a browser does after a click comes a moment later, such as opening a link.
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  if (windowWidth === undefined) {
    await step('Open the page', async () => {});
  } else {
    await step(`Open the page in a window ${windowWidth} pixels wide`, () =>
      resizeWindow(windowWidth),
    );
  }
  return {
    click: (name) => step(`Click "${name}"`, () => clickOn(name)),
    type: (text, label) => step(`Type "${text}" into "${label}"`, () => typeInto(label, text)),
    press: (key) => step(`Press ${key}`, () => pressKey(key)),
    resize: (width) => step(`Make the window ${width} pixels wide`, () => resizeWindow(width)),
    step,
  };
}

const whatChanged = (before: readonly string[], now: readonly string[]) =>
  now.filter((line) => !before.includes(line));

/** Runs code of an example and says how often the browser calculated the layout because of it. */
export async function noteLayouts(code: () => void): Promise<void> {
  const before = await countLayouts();
  code();
  // The browser would do this one before the next frame, which might come too late to be counted.
  document.body.getBoundingClientRect();
  note('Layouts', String((await countLayouts()) - before));
}
