import { describe, expect, it } from 'vitest';
import { sectionBeingRead } from './useKeepPlace.ts';

const sectionAt = (top: number) => ({ getBoundingClientRect: () => ({ top }) as DOMRect });
const sections = [sectionAt(-900), sectionAt(-40), sectionAt(700)];

describe('sectionBeingRead', () => {
  it('is the last one that starts above the given height', () => {
    expect(sectionBeingRead(sections, 300)).toBe(sections[1]);
    expect(sectionBeingRead(sections, 700)).toBe(sections[2]);
  });

  it('is nothing before the first section', () => {
    expect(sectionBeingRead(sections, -1000)).toBeUndefined();
  });
});
