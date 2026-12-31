import { describe, expect, it } from 'vitest';
import { lensFor, project, type FreeArea, type Lens } from './camera.ts';
import { galaxies } from './galaxies.ts';
import type { Box } from './placeNames.ts';
import {
  layoutOf,
  nameNudge,
  signaledOnMap,
  signalPosition,
  signalRoom,
  type MapLayout,
} from './signals.ts';
import { distance } from './vec3.ts';
import { poseFor } from './views.ts';

interface Screen {
  mapHeight: number;
  /** The part of the map that's free, as the page measures it. */
  area: FreeArea;
  buttons: Box;
  /** Any signal can show its name here, under a mouse. A phone only names the next one to try. */
  hasNames: boolean;
}

function phone(width: number, height: number): Screen {
  const mapHeight = Math.max(height * 0.62, 320);
  return {
    mapHeight,
    area: { left: 0, top: 64, width, height: mapHeight - 132 },
    buttons: {
      left: width - 216,
      right: width - 16,
      top: mapHeight - 56,
      bottom: mapHeight - 12,
    },
    hasNames: false,
  };
}

function computer(width: number, height: number): Screen {
  return {
    mapHeight: height,
    area: { left: 416, top: 56, width: width - 440, height: height - 112 },
    buttons: { left: width - 68, right: width - 24, top: height - 224, bottom: height - 24 },
    hasNames: true,
  };
}

const screens: Record<string, Screen> = {
  'a small phone': phone(320, 568),
  'a short phone': phone(375, 548),
  'a phone': phone(390, 664),
  'a tall phone': phone(390, 844),
  'a phone on its side': phone(844, 390),
  'a tablet': phone(820, 1180),
  'a narrow window': computer(1024, 768),
  'a small laptop': computer(1280, 720),
  'a laptop': computer(1440, 900),
  'a big screen': computer(1920, 1080),
  'a very big screen': computer(2560, 1300),
};

/** In pixels, with the padding around them. */
const galaxyNameWidths: Record<string, number> = {
  javascript: 190,
  java: 50,
  python: 62,
  rust: 48,
  go: 36,
};

function galaxyBoxes(lens: Lens): Box[] {
  return galaxies.map(({ id, center, radius }) => {
    const { x, y, scale } = project(center, lens);
    const width = galaxyNameWidths[id] ?? 0;
    const bottom = y + radius * scale * 0.625 + 18;
    return { left: x - width / 2, right: x + width / 2, top: bottom - 28, bottom };
  });
}

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const positions = (layout: MapLayout) =>
  Array.from({ length: signalRoom }, (_, index) => signalPosition(index, layout)).filter(
    (position) => position !== undefined,
  );

describe('signalPosition', () => {
  it.each(['tall', 'small', 'wide'] as const)('keeps signals out of every galaxy: %s', (layout) => {
    expect(positions(layout)).toHaveLength(signalRoom);
    for (const position of positions(layout)) {
      for (const { center, radius } of galaxies) {
        expect(distance(position, center)).toBeGreaterThan(radius);
      }
    }
  });

  describe.each(Object.entries(screens))('on %s', (_, { mapHeight, area, buttons, hasNames }) => {
    const lens = lensFor(poseFor({ kind: 'universe' }, [], area), area);
    // The part of a signal that shows, and its name where it has one.
    const [side, below] = hasNames ? [72, 62] : [18, 18];
    const signals = positions(layoutOf(area)).map((position): Box => {
      const { x, y } = project(position, lens);
      return { left: x - side, right: x + side, top: y - 18, bottom: y + below };
    });

    it('fits every signal on the map', () => {
      for (const { left, right, top, bottom } of signals) {
        expect(left).toBeGreaterThan(area.left - 12);
        expect(right).toBeLessThan(area.left + area.width + 24);
        expect(top).toBeGreaterThan(55);
        expect(bottom).toBeLessThan(mapHeight);
      }
    });

    if (hasNames) {
      it('keeps the first name out of the shade behind the list', () => {
        const shadeEnds = 28 * 16;
        const namePadding = 10;
        expect((signals[0]?.left ?? 0) + namePadding).toBeGreaterThan(shadeEnds);
      });
    }

    it('keeps them clear of the buttons and the names of the galaxies', () => {
      const others = [buttons, ...galaxyBoxes(lens)];
      const covered = signals.flatMap((signal) => others.filter((box) => overlaps(signal, box)));
      expect(covered).toEqual([]);
    });

    it('leaves a finger room to press each one, and its name room to be read', () => {
      for (const [index, signal] of signals.entries()) {
        for (const other of signals.slice(index + 1)) {
          const apart = Math.hypot(signal.left - other.left, signal.top - other.top);
          expect(apart).toBeGreaterThan(44);
          if (hasNames) expect(overlaps(signal, other)).toBe(false);
        }
      }
    });

    it('keeps the names of the galaxies clear of the buttons', () => {
      const text = galaxyBoxes(lens).map((box) => ({ ...box, bottom: box.bottom - 4 }));
      expect(text.filter((box) => overlaps(box, buttons))).toEqual([]);
    });
  });

  it('has nowhere to put more than that', () => {
    expect(signalPosition(signalRoom, 'wide')).toBeUndefined();
  });
});

describe('signaledOnMap', () => {
  const incidents = ['easy', 'medium', 'hard', 'harder'].map((id) => ({ id }));
  const shown = (resolved: readonly string[], room = 2) =>
    signaledOnMap(incidents, ({ id }) => resolved.includes(id), room).map(({ id }) => id);

  it('shows every incident when there is room, resolved or not', () => {
    expect(shown(['easy'], 4)).toEqual(['easy', 'medium', 'hard', 'harder']);
  });

  it('shows the first ones when there are too many', () => {
    expect(shown([])).toEqual(['easy', 'medium']);
  });

  it('gives the spot of a resolved incident to the one that waits for it', () => {
    expect(shown(['easy'])).toEqual(['hard', 'medium']);
    expect(shown(['medium'])).toEqual(['easy', 'harder']);
    expect(shown(['easy', 'medium'])).toEqual(['hard', 'harder']);
  });

  it('never moves an incident, whatever is resolved after it got its spot', () => {
    expect(shown(['medium'])[1]).toBe('harder');
    expect(shown(['medium', 'easy'])[1]).toBe('harder');
  });

  it('passes over one that was resolved while it waited', () => {
    expect(shown(['easy', 'hard'])).toEqual(['easy', 'medium']);
    expect(shown(['easy', 'medium'], 1)).toEqual(['hard']);
  });

  it('goes back to the first ones when all are resolved', () => {
    expect(shown(['easy', 'medium', 'hard', 'harder'])).toEqual(['easy', 'medium']);
  });
});

describe('nameNudge', () => {
  it.each([
    ['the left edge', 40, 38],
    ['the middle', 200, 0],
    ['the right edge', 341, -29],
  ])('keeps a name near %s on the map', (_, x, expected) => {
    expect(nameNudge(x, 390)).toBe(expected);
  });
});
