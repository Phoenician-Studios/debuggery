import { describe, expect, it } from 'vitest';
import { centerOf, frameOf, placeLink, placeTag } from './layout.ts';
import { describeScene, type Box } from './scene.ts';

const box = (id: string, column: number, row: number, more: Partial<Box> = {}): Box => ({
  id,
  text: id,
  column,
  row,
  ...more,
});

describe('describeScene', () => {
  it('reads the boxes row by row, with what stands out about them', () => {
    const scene = {
      boxes: [box('c', 0, 1, { look: 'faded' }), box('b', 1, 0, { text: '' }), box('a', 0, 0)],
      links: [{ from: 'a', to: 'c' }],
      tags: [{ id: 'low', text: 'low', at: 'a' }],
    };
    expect(describeScene(scene)).toBe('a (low, leads to c), empty. c (out of the running).');
  });
});

describe('the layout', () => {
  const first = { says: '', scene: { boxes: [box('a', 0, 0)] } };
  const second = {
    says: '',
    scene: {
      boxes: [box('a', 0, 0), box('b', 2, 1)],
      tags: [
        { id: 'x', text: 'x', at: 'b' },
        { id: 'y', text: 'y', at: 'b' },
      ],
    },
  };
  const frame = frameOf({ title: '', steps: [first, second] });

  it('makes one frame that fits every step', () => {
    expect(frame.width).toBe(2 * 54 + 46 + 12);
    const lowestTag = placeTag(box('b', 2, 1), 1, frame);
    expect(lowestTag.y).toBeLessThan(frame.height);
  });

  it('stacks the tags on one box', () => {
    const [upper, lower] = [0, 1].map((position) => placeTag(box('b', 2, 1), position, frame));
    expect(lower?.x).toBe(upper?.x);
    expect(lower?.y).toBeGreaterThan(upper?.y ?? Infinity);
  });

  it('starts and ends a link at the edges of its boxes', () => {
    const [a, b] = [box('a', 0, 0), box('b', 2, 0, { span: 2 })];
    const { start, end } = placeLink(a, b, frame);
    expect(start.x - centerOf(a, frame).x).toBe(23);
    expect(centerOf(b, frame).x - end.x).toBe(50);
    expect(start.y).toBe(end.y);
  });
});
