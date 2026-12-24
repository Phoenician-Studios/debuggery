import { describe, expect, it } from 'vitest';
import { currentSection, sectionIdOf } from './sections.ts';

describe('sectionIdOf', () => {
  it.each([
    ['In a component', 'in-a-component'],
    ["Don’t push it, don't", 'dont-push-it-dont'],
    ['What does it cost?', 'what-does-it-cost'],
  ])('turns "%s" into %s', (title, id) => {
    expect(sectionIdOf(title)).toBe(id);
  });
});

describe('currentSection', () => {
  const at = (headingTops: number[], isAtEnd = false) =>
    currentSection({ headingTops, windowHeight: 900, isAtEnd });

  it('is the last one whose heading reached the upper third', () => {
    expect(at([-500, 300, 301])).toBe(1);
    expect(at([-900, -500, -100])).toBe(2);
  });

  it('is none before the first heading, or without headings', () => {
    expect(at([400, 800])).toBeNull();
    expect(at([], true)).toBeNull();
  });

  it('is the last one at the end of the page', () => {
    expect(at([-500, 500, 700], true)).toBe(2);
  });
});
