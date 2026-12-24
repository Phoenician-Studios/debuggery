import { describe, expect, it } from 'vitest';
import {
  nameOffset,
  nudgeOffButtons,
  placeNames,
  type NamedStar,
  type NameSlot,
} from './placeNames.ts';

function star(id: string, x: number, side: NameSlot['side'] = 'below'): NamedStar {
  return { id, x, y: 100, width: 120, height: 40, side };
}

describe('placeNames', () => {
  it('uses the side each star asks for when there is room', () => {
    const slots = placeNames([star('a', 0), star('b', 200, 'above')]);
    expect(slots.get('a')).toEqual({ side: 'below', row: 0 });
    expect(slots.get('b')).toEqual({ side: 'above', row: 0 });
  });

  it('tries the other side, then a row farther out, then leaves the name out', () => {
    const crowded = ['a', 'b', 'c', 'd', 'e'].map((id, index) => star(id, index * 10));
    expect([...placeNames(crowded)]).toEqual([
      ['a', { side: 'below', row: 0 }],
      ['b', { side: 'above', row: 0 }],
      ['c', { side: 'below', row: 1 }],
      ['d', { side: 'above', row: 1 }],
    ]);
  });

  it('tries again with a left-out name first when that fits more names', () => {
    const at = (id: string, x: number, y: number, width: number) => ({ ...star(id, x), y, width });
    const stars = [at('a', 20, 100, 60), at('b', 120, 100, 120), at('c', 100, 100, 120)];
    expect(placeNames([...stars, at('d', 40, 130, 160)]).size).toBe(4);
  });

  it("leaves out a name that would seem to be another star's", () => {
    const crowd = [star('a', 0), star('b', 10), star('c', 20)];
    const above = { ...star('above', 70), y: 20 };
    const below = { ...star('below', 70), y: 190 };
    expect(placeNames([...crowd, above, below]).has('c')).toBe(false);
  });

  it('keeps names off the other stars', () => {
    const under = { ...star('under', 0), y: 150 };
    expect(placeNames([star('a', 0), under]).get('a')).toEqual({ side: 'above', row: 0 });
  });

  it('leaves a name where it was while that still works', () => {
    const above: NameSlot = { side: 'above', row: 0 };
    expect(placeNames([star('a', 0)], new Map([['a', above]])).get('a')).toEqual(above);
  });

  it('moves a name whose old spot is taken', () => {
    const below: NameSlot = { side: 'below', row: 0 };
    const previous = new Map([
      ['a', below],
      ['b', below],
    ]);
    expect(placeNames([star('a', 0), star('b', 60)], previous).get('b')).toEqual({
      side: 'above',
      row: 0,
    });
  });
});

describe('nameOffset', () => {
  it('puts the second row past the first', () => {
    const first = nameOffset({ side: 'below', row: 0 }, 40);
    expect(nameOffset({ side: 'below', row: 1 }, 40)).toBeGreaterThanOrEqual(first + 40);
  });
});

describe('nudgeOffButtons', () => {
  const buttons = { left: 280, right: 380, top: 400, bottom: 500 };

  it('moves a name to the left of the buttons it would sit under', () => {
    expect(nudgeOffButtons({ left: 220, right: 320, top: 390, bottom: 420 }, buttons)).toBe(-46);
  });

  it('leaves a name alone above the buttons or beside them', () => {
    expect(nudgeOffButtons({ left: 220, right: 320, top: 300, bottom: 330 }, buttons)).toBe(0);
    expect(nudgeOffButtons({ left: 100, right: 200, top: 390, bottom: 420 }, buttons)).toBe(0);
  });
});
