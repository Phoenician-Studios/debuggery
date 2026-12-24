import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { difficulties, difficultyColors } from './difficulty/difficulty.ts';
import { contrast } from './test/contrast.ts';
import { required } from './test/required.ts';

const styles = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
const color = (name: string) =>
  required(new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(styles)?.[1], `--${name}`);

const surfaces = ['space', 'panel', 'panel-raised'];

it.each([
  'ink',
  'ink-soft',
  'starlight',
  'accent',
  'good',
  'bad',
  'report',
  'evidence',
  'signal',
  'probe-ink',
])('--%s is readable on the page and on every panel', (name) => {
  for (const surface of surfaces) {
    expect(contrast(color(name), color(surface)), surface).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(difficulties)('%s is readable as text on every panel', (difficulty) => {
  for (const surface of surfaces) {
    expect(contrast(difficultyColors[difficulty], color(surface)), surface).toBeGreaterThan(4.5);
  }
});

it.each(['starlight', 'accent', 'probe-ink'])('--on-light is readable on --%s', (name) => {
  expect(contrast(color('on-light'), color(name))).toBeGreaterThanOrEqual(4.5);
});

it.each([
  ['good', 'good-shade'],
  ['bad', 'bad-shade'],
])('--%s is readable on --%s', (name, shade) => {
  expect(contrast(color(name), color(shade))).toBeGreaterThanOrEqual(4.5);
});

it('draws the sky on the color of the page, so it has no visible edge', () => {
  const sky = readFileSync(new URL('./galaxy/sky/skyRenderer.ts', import.meta.url), 'utf8');
  expect(sky).toContain(`parseColor('${color('space')}')`);
});
