import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { sampleBug, textOf } from './sampleBug.ts';

type Card = { stamps: number; isFree: boolean };

const { file, fault, fix, tenthStamp } = sampleBug;

/** Buys one more coffee on a card, with the faulty line swapped for another if there is one. */
function buyCoffee(stampsBefore: number, faultyLine?: string): Card {
  const lines = file.lines.map((line, index) =>
    index + 1 === fault.line && faultyLine ? faultyLine : line,
  );
  const script = `${lines.join('\n')}\naddStamp({ stamps: ${stampsBefore} })`;
  return { ...(runInNewContext(script) as Card) };
}

describe('the bug on the home page', () => {
  it('does what its report says', () => {
    expect(buyCoffee(9)).toEqual(tenthStamp);
    expect(buyCoffee(10).isFree).toBe(true);
  });

  it('gives the free coffee on the tenth stamp once it is fixed', () => {
    expect(buyCoffee(8, textOf(fix)).isFree).toBe(false);
    expect(buyCoffee(9, textOf(fix)).isFree).toBe(true);
  });

  it('has something to say about every line but the faulty one', () => {
    const others = file.lines.map((_, index) => index + 1).filter((line) => line !== fault.line);
    expect(Object.keys(sampleBug.innocent).map(Number)).toEqual(others);
  });
});
