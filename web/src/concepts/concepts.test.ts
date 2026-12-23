import { describe, expect, it } from 'vitest';
import { relatedBy, type ConceptId } from './concepts.ts';

const item = (id: string, ...concepts: ConceptId[]) => ({ id, concepts });

describe('relatedBy', () => {
  it('puts the item that shares the most concepts first and leaves out the rest', () => {
    const items = [item('one', 'async'), item('none', 'sorting'), item('two', 'timers', 'async')];
    expect(relatedBy(['async', 'timers'], items).map(({ id }) => id)).toEqual(['two', 'one']);
  });

  it('finds nothing when no concept matches', () => {
    expect(relatedBy(['stacks'], [item('one', 'async')])).toEqual([]);
  });
});
