// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, pageAfter, sent, stepPrinter, text } from './support/page/steps.ts';

function page(content: string): HTMLElement {
  const main = document.createElement('main');
  main.innerHTML = content;
  document.body.replaceChildren(main);
  return main;
}

describe('text', () => {
  it('gives each block of text a line, with its buttons and fields in place', () => {
    const shown = text.lines(
      page(`
        <h1>Knife <em>skills</em></h1>
        <label>Name <input value="Ana"></label>
        <label><input type="checkbox" checked> Vegan</label>
        <!-- A comment --><p style="display: none">Not yet</p>
        <div>
          <button>Save</button> <button disabled>Cancel</button>
          <select><option>Mon</option><option selected>Tue</option></select>
        </div>
      `),
    );
    expect(shown).toEqual([
      'Knife skills',
      'Name "Ana" ☑ Vegan',
      '[Save] [Cancel] (disabled) "Tue"',
    ]);
  });

  it('is empty for an empty page', () => {
    expect(text.lines(page('<div> </div>'))).toEqual([]);
  });
});

describe('html', () => {
  it('gives an element that only has text in it a line of its own', () => {
    const content =
      '<main class="a"><h1>Departures</h1><p><b>Lakeside</b> in 4 minutes</p></main><hr>';
    expect(html.lines(page(content))).toEqual([
      '<main class="a">',
      '  <h1>Departures</h1>',
      '  <p><b>Lakeside</b> in 4 minutes</p>',
      '</main>',
      '<hr>',
    ]);
  });
});

describe('pageAfter', () => {
  const buttons = '[Save] [Cancel]';

  it.each([
    ['one line', [], ['Hello'], ['Page: Hello']],
    ['several lines', [], [buttons, 'Hello'], ['Page:', `  ${buttons}`, '  Hello']],
    ['nothing', ['Hello'], [], ['Page: (empty)']],
    ['the same buttons', [buttons], [buttons, 'Hello'], ['Page: Hello']],
    [
      'a button that is now disabled',
      ['[Save]'],
      ['[Save] (disabled)'],
      ['Page: [Save] (disabled)'],
    ],
    ['fewer buttons', [buttons, 'Hello'], ['Hello'], ['Page: Hello', `Gone: ${buttons}`]],
    ['a button that is now on another line', ['[Save]'], ['Name [Save]'], ['Page: Name [Save]']],
    ['nothing new', [buttons, 'Hello'], [buttons, 'Hello'], ['Page: (no change)']],
  ])('shows a page with %s', (_name, before, now, lines) => {
    expect(pageAfter(before, now)).toEqual(lines);
  });

  it('can call it something else', () => {
    expect(pageAfter([], ['<hr>'], html.label)).toEqual(['HTML: <hr>']);
  });
});

describe('stepPrinter', () => {
  afterEach(() => vi.restoreAllMocks());

  it('prints each step with what was logged and what the page shows', async () => {
    const printed: unknown[] = [];
    vi.spyOn(console, 'log').mockImplementation((line) => printed.push(line));
    let shown: string[] | undefined = ['Seats: 1'];
    const step = stepPrinter(() => shown);
    await step('Open the page', async () => console.log('loaded', 2));
    await step('Leave the page', async () => {
      shown = undefined;
    });
    await step('Wait 100 ms', async () => sent('GET /seats'));
    await step('Wait 100 ms', async () => undefined);
    expect(printed).toEqual([
      'Open the page',
      '  Console: loaded 2',
      '  Page: Seats: 1',
      'Leave the page',
      'Wait 100 ms',
      '  Request: GET /seats',
      'Wait 100 ms',
      '  (nothing happens)',
    ]);
  });

  it('can show something else than the text of the page', async () => {
    const printed: unknown[] = [];
    vi.spyOn(console, 'log').mockImplementation((line) => printed.push(line));
    let shown = ['Width: 200 pixels', 'Focus: nothing'];
    const step = stepPrinter(
      () => Promise.resolve(shown),
      (before, now) => now.filter((line) => !before.includes(line)),
    );
    await step('Open the page', async () => undefined);
    await step('Press Tab', async () => {
      shown = ['Width: 200 pixels', 'Focus: button "Save"'];
    });
    await step('Press a', async () => undefined);
    expect(printed).toEqual([
      'Open the page',
      '  Width: 200 pixels',
      '  Focus: nothing',
      'Press Tab',
      '  Focus: button "Save"',
      'Press a',
      '  (nothing happens)',
    ]);
  });
});
