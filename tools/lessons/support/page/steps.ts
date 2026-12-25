/** Prints what happens on a page, one step at a time, in the form a lesson shows it. */

/** What a lesson shows of a page, and what it's called in front of the lines. */
export interface Shows {
  label: string;
  lines: (page: HTMLElement) => readonly string[];
}

const isShown = (element: Element) => getComputedStyle(element).display !== 'none';
const startsLine = (element: Element) => !getComputedStyle(element).display.startsWith('inline');

/** What a person sees of an element that isn't text: the label of a button, or what's in a field. */
function controlIn(element: Element): string | undefined {
  if (element instanceof HTMLButtonElement) {
    return `[${element.textContent}]${element.disabled ? ' (disabled)' : ''}`;
  }
  if (element instanceof HTMLInputElement && element.type === 'checkbox') {
    return element.checked ? '☑' : '☐';
  }
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return `"${element.value}"`;
  }
  return element instanceof HTMLSelectElement ? `"${element.selectedOptions[0]?.text}"` : undefined;
}

/** What a person sees on a page: a line for each block of text, with its buttons and fields. */
function linesOfText(page: HTMLElement): string[] {
  const lines = [''];
  const add = (words: string) => lines.push(`${lines.pop()}${words}`);
  const visit = (node: Node) => {
    if (node instanceof Text) return add(node.data);
    if (!(node instanceof Element) || !isShown(node)) return;
    const control = controlIn(node);
    if (control !== undefined) return add(` ${control} `);
    if (startsLine(node)) lines.push('');
    node.childNodes.forEach(visit);
    if (startsLine(node)) lines.push('');
  };
  page.childNodes.forEach(visit);
  return lines.map((line) => line.replace(/\s+/g, ' ').trim()).filter((line) => line !== '');
}

/** The HTML of an element. One that holds other blocks has them on lines of their own. */
function linesOfHtml(element: Element): string[] {
  const children = [...element.children];
  if (!children.some(startsLine)) return [element.outerHTML];
  const [start] = element.outerHTML.split(element.innerHTML);
  const inside = children.flatMap(linesOfHtml).map((line) => `  ${line}`);
  return [start ?? '', ...inside, `</${element.localName}>`];
}

export const text: Shows = { label: 'Page', lines: linesOfText };

/** For lessons about the HTML itself. */
export const html: Shows = {
  label: 'HTML',
  lines: (page) => [...page.children].flatMap(linesOfHtml),
};

declare global {
  /** Comes from browser.mjs. */
  function stopClock(): (ms: number) => Promise<void>;
}

const isButtonRow = (line: string) => /^(\[[^\]]*\]( \(disabled\))? ?)+$/.test(line);

/** A label with one line behind it, or with several under it. */
export function labelled(label: string, lines: readonly string[]): string[] {
  const [only, ...others] = lines;
  if (only === undefined) return [];
  return others.length === 0
    ? [`${label}: ${only}`]
    : [`${label}:`, ...lines.map((line) => `  ${line}`)];
}

/**
 * What a step did to the page. Buttons are repeated only when they've changed, because every step
 * would otherwise list all of them again.
 */
export function pageAfter(
  before: readonly string[],
  now: readonly string[],
  label = text.label,
): string[] {
  if (now.length === 0) return [`${label}: (empty)`];
  if (now.join('\n') === before.join('\n')) return [`${label}: (no change)`];
  const lines = now.filter((line) => !isButtonRow(line) || !before.includes(line));
  const hasNewButtons = lines.some(isButtonRow);
  const gone = hasNewButtons
    ? []
    : before.filter((line) => isButtonRow(line) && !now.some((other) => other.includes(line)));
  return [...labelled(label, lines), ...gone.map((line) => `Gone: ${line}`)];
}

/** The real one, which a step takes over to see what the code of an example logs. */
let log = console.log;
let printed = 0;

function print(line: string): void {
  printed += 1;
  log(line);
}

/** Prints something that happens during a step and that the page doesn't show. */
export const note = (label: string, line: string) => print(`  ${label}: ${line}`);

/** Prints a request that the code of an example sends. */
export const sent = (request: string) => note('Request', request);

/** What a step changed, from the lines before it and after it. */
type Changes = (before: readonly string[], now: readonly string[]) => readonly string[];

type Lines = readonly string[] | undefined;

/**
 * Returns a function that takes a step and prints its name, what the code logged during it and
 * what changed on the page. Once the visitor has left, there's no page to show.
 */
export function stepPrinter(shown: () => Lines | Promise<Lines>, changes: Changes = pageAfter) {
  let before: Lines = [];
  let isOpen = false;
  return async (name: string, action: () => Promise<unknown>): Promise<void> => {
    log = console.log;
    print(name);
    const start = printed;
    console.log = (...values: unknown[]) => note('Console', values.join(' '));
    try {
      await action();
    } finally {
      console.log = log;
    }
    const now = await shown();
    if (now) changes(before ?? [], now).forEach((line) => print(`  ${line}`));
    const couldChange = isOpen && (now !== undefined || before === undefined);
    if (couldChange && printed === start) print('  (nothing happens)');
    before = now;
    isOpen = true;
  };
}
