import type { Box, Scene, Walkthrough } from './scene.ts';

export const boxHeight = 40;
export const columnWidth = 54;
const rowHeight = 78;
const columnGap = 8;
const tagHeight = 17;
const margin = 6;

export interface Point {
  x: number;
  y: number;
}

/** The part of the drawing that every step needs, so that nothing but the boxes moves. */
export interface Frame {
  width: number;
  height: number;
  /** What to add to a place in columns and rows to get it inside the frame. */
  left: number;
  top: number;
}

export const widthOf = ({ span = 1 }: Box) => span * columnWidth - columnGap;

export function frameOf({ steps }: Walkthrough): Frame {
  const scenes = steps.map(({ scene }) => scene);
  const boxes = scenes.flatMap((scene) => scene.boxes);
  const left = Math.min(...boxes.map((box) => box.column * columnWidth - widthOf(box) / 2));
  const right = Math.max(...boxes.map((box) => box.column * columnWidth + widthOf(box) / 2));
  const top = Math.min(...boxes.map(({ row }) => row * rowHeight - boxHeight / 2));
  const bottom = Math.max(...scenes.flatMap(lowestPoints));
  return {
    width: right - left + 2 * margin,
    height: bottom - top + 2 * margin,
    left: margin - left,
    top: margin - top,
  };
}

/** The bottom of each box, with the tags that hang below it. */
function lowestPoints({ boxes, tags = [] }: Scene): number[] {
  return boxes.map(({ id, row }) => {
    const hanging = tags.filter(({ at }) => at === id).length;
    return row * rowHeight + boxHeight / 2 + (hanging > 0 ? hanging * tagHeight + 6 : 0);
  });
}

export function centerOf({ column, row }: Box, { left, top }: Frame): Point {
  return { x: left + column * columnWidth, y: top + row * rowHeight };
}

/** Where a tag's text goes: under its box, and under the tags that got there first. */
export function placeTag(box: Box, position: number, frame: Frame): Point {
  const { x, y } = centerOf(box, frame);
  return { x, y: y + boxHeight / 2 + 14 + position * tagHeight };
}

/** The ends of a link, at the edges of its two boxes. */
export function placeLink(from: Box, to: Box, frame: Frame): { start: Point; end: Point } {
  const a = centerOf(from, frame);
  const b = centerOf(to, frame);
  return { start: edgeTowards(a, b, widthOf(from)), end: edgeTowards(b, a, widthOf(to)) };
}

/** Where the line from the middle of a box to another point leaves the box. */
function edgeTowards(middle: Point, target: Point, width: number): Point {
  const dx = target.x - middle.x;
  const dy = target.y - middle.y;
  if (dx === 0 && dy === 0) return middle;
  const share = Math.min(width / 2 / Math.abs(dx), boxHeight / 2 / Math.abs(dy));
  return { x: middle.x + dx * share, y: middle.y + dy * share };
}
