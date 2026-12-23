import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { sampleBug, textOf } from './sampleBug.ts';

type Card = { stamps: number; isFree: boolean };

const { file, fault, fixes, tenthStamp } = sampleBug;

/** Buys one more coffee on a card, with the faulty line swapped for another if there is one. */
function buyCoffee(stampsBefore: number, faultyLine?: string): Card {
  const lines = file.lines.map((line, index) =>
    index + 1 === fault.line && faultyLine ? faultyLine : line,
  );
  const script = `${lines.join('\n')}\naddStamp({ stamps: ${stampsBefore} })`;
  return { ...(runInNewContext(script) as Card) };
}

/** The two coffees customers wrote in about, checked in order. */
function firstFailure(faultyLine: string): string | null {
  if (!buyCoffee(9, faultyLine).isFree) return 'The tenth coffee isn’t free.';
  if (!buyCoffee(10, faultyLine).isFree) return 'The eleventh coffee isn’t free.';
  return null;
}

describe('the bug on the home page', () => {
  it('does what its report says', () => {
    expect(buyCoffee(9)).toEqual(tenthStamp);
    expect(buyCoffee(10).isFree).toBe(true);
  });

  it.each(fixes)('shows what happened with fix %#', ({ line, failure }) => {
    expect(firstFailure(textOf(line))).toBe(failure);
  });

  it('has something to say about every line but the faulty one', () => {
    const others = file.lines.map((_, index) => index + 1).filter((line) => line !== fault.line);
    expect(Object.keys(sampleBug.innocent).map(Number)).toEqual(others);
  });
});
