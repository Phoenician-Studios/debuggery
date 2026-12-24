/** Where a name sits: on one side of its star, right beside it or one row farther out. */
export interface NameSlot {
  side: 'above' | 'below';
  row: 0 | 1;
}

export interface NamedStar {
  id: string;
  x: number;
  y: number;
  /** The size of its name, in pixels. */
  width: number;
  height: number;
  /** The side to use when both are free. */
  side: NameSlot['side'];
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Pixels from the middle of a star to the nearest edge of its name. */
const starToName = 30;
/** Pixels kept clear between two names. */
const gap = 6;
/** Half the width of a star's symbol, which names shouldn't cover. */
const starRadius = 14;

/** How much closer than its own star another star may be before a name seems to belong to it. */
const nearestShare = 0.5;
/** How many times to try again with the names that were left out going first. */
const retries = 3;

/**
 * Finds a spot for each name where it covers no other name and doesn't look like it
 * belongs to another star. A name that was already showing keeps its spot while that still
 * works, so names don't jump around as the camera moves. A name with no spot is left out.
 */
export function placeNames(
  stars: readonly NamedStar[],
  previous: ReadonlyMap<string, NameSlot> = new Map(),
): Map<string, NameSlot> {
  let order = stars;
  let best = placeInOrder(order, previous);
  for (let retry = 0; retry < retries && best.size < stars.length; retry += 1) {
    const isLeftOut = ({ id }: NamedStar) => !best.has(id);
    order = [...order.filter(isLeftOut), ...order.filter((star) => !isLeftOut(star))];
    const next = placeInOrder(order, previous);
    if (next.size > best.size) best = next;
  }
  return best;
}

function placeInOrder(
  stars: readonly NamedStar[],
  previous: ReadonlyMap<string, NameSlot>,
): Map<string, NameSlot> {
  const placed = new Map<string, NameSlot>();
  const taken: Box[] = [];

  for (const star of stars) {
    const otherStars = stars.filter(({ id }) => id !== star.id);
    const last = previous.get(star.id);
    const slot = [...(last ? [last] : []), ...slotsFor(star)].find((each) => {
      const box = nameBox(star, each);
      const reach = distanceTo(box, star);
      return (
        !taken.some((other) => overlaps(box, other)) &&
        !otherStars.some(
          (other) =>
            overlaps(box, symbolBox(other)) || distanceTo(box, other) < reach * nearestShare,
        )
      );
    });
    if (!slot) continue;
    placed.set(star.id, slot);
    taken.push(nameBox(star, slot));
  }
  return placed;
}

/** How far a name's nearest edge is from the middle of its star. */
export function nameOffset(slot: NameSlot, height: number): number {
  return starToName + slot.row * (height + gap);
}

/** How far to move a constellation's name sideways, so that the map's buttons don't cover it. */
export function nudgeOffButtons(name: Box, buttons: Box): number {
  return overlaps(name, buttons) ? buttons.left - gap - name.right : 0;
}

function slotsFor({ side }: NamedStar): NameSlot[] {
  const otherSide = side === 'above' ? 'below' : 'above';
  return [
    { side, row: 0 },
    { side: otherSide, row: 0 },
    { side, row: 1 },
    { side: otherSide, row: 1 },
  ];
}

function nameBox({ x, y, width, height }: NamedStar, slot: NameSlot): Box {
  const offset = nameOffset(slot, height);
  const top = slot.side === 'below' ? y + offset : y - offset - height;
  return { left: x - width / 2, right: x + width / 2, top, bottom: top + height };
}

function symbolBox({ x, y }: NamedStar): Box {
  return {
    left: x - starRadius,
    right: x + starRadius,
    top: y - starRadius,
    bottom: y + starRadius,
  };
}

function distanceTo(box: Box, { x, y }: NamedStar): number {
  return Math.hypot(
    Math.max(box.left - x, 0, x - box.right),
    Math.max(box.top - y, 0, y - box.bottom),
  );
}

function overlaps(a: Box, b: Box): boolean {
  return (
    a.left < b.right + gap &&
    b.left < a.right + gap &&
    a.top < b.bottom + gap &&
    b.top < a.bottom + gap
  );
}
