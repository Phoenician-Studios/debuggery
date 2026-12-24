import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contrast } from '../test/contrast.ts';
import { required } from '../test/required.ts';
import { syntaxClasses } from './syntaxClasses.ts';

const styles = `\n${readFileSync(new URL('../styles.css', import.meta.url), 'utf8')}`;

/** The color a rule sets, following one `var(--name)` if that's what it uses. */
function colorIn(selector: string, property: string): string {
  const rule = required(styles.split(`\n${selector} {`)[1]?.split('}')[0], selector);
  const value = required(
    new RegExp(`(?:^|\\s)${property}: ([^;]+);`).exec(rule)?.[1],
    `${property} in ${selector}`,
  );
  const variable = /^var\((--[a-z-]+)\)$/.exec(value)?.[1];
  return variable ? colorIn(':root', variable) : value;
}

const backgrounds = {
  normal: colorIn(':root', '--code-bg'),
  hovered: colorIn('.code-line--selectable:focus-visible', 'background'),
  selected: colorIn('.code-line--selected:is(:hover, :focus-visible)', 'background'),
  fault: colorIn('.code-line--fault', 'background'),
};

it.each(syntaxClasses.map((entry) => entry.class))('%s is readable on every line', (name) => {
  for (const background of Object.values(backgrounds)) {
    expect(contrast(colorIn(`.${name}`, 'color'), background)).toBeGreaterThanOrEqual(4.5);
  }
});

it('a line that was ruled out is readable', () => {
  const muted = colorIn('.code-line--ruled-out', 'color');
  expect(contrast(muted, backgrounds.normal)).toBeGreaterThanOrEqual(4.5);
});
