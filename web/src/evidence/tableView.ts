export interface Column {
  name: string;
  left: number;
  right: number;
}

/** The part of a table that's on the screen, measured from the table's own left edge. */
export interface View {
  left: number;
  right: number;
}

/** Browsers round a scroll position, so an edge can be off by a pixel. */
const rounding = 1;

/** How far a cut edge fades, 1.5rem in evidence.css. What comes into view stays clear of it. */
const fade = 24;

function firstCutOff(columns: readonly Column[], view: View): Column | undefined {
  return columns.find(({ right }) => right > view.right + rounding);
}

/** The columns that end past the right edge of the view. */
export function columnsCutOff(columns: readonly Column[], view: View): string[] {
  const first = firstCutOff(columns, view);
  return first ? columns.slice(columns.indexOf(first)).map(({ name }) => name) : [];
}

/** Where to scroll to for the columns that are cut off, or back to the start when none are. */
export function nextLeft(columns: readonly Column[], view: View): number {
  const first = firstCutOff(columns, view);
  if (!first) return 0;
  // A column can be wider than the view. Then the next view starts where this one ends.
  const next = first.left - fade;
  return next > view.left + rounding ? next : view.right - fade;
}
