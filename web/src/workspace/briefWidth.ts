import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const briefWidthKey = 'debuggery.workspace.brief-width';

/** How wide the column beside the work can be, in rem. */
export const briefWidths = { least: 16, usual: 21, most: 34 };

export function withinLimits(width: number): number {
  return Math.round(Math.min(briefWidths.most, Math.max(briefWidths.least, width)));
}

/** The width this browser was left at, or the usual one. */
export function loadBriefWidth(store: KeyValueStore): number {
  const saved = Number(store.getItem(briefWidthKey) ?? Number.NaN);
  return Number.isFinite(saved) ? withinLimits(saved) : briefWidths.usual;
}

export function saveBriefWidth(store: KeyValueStore, width: number): void {
  store.setItem(briefWidthKey, String(width));
}

/** Where a key moves the divider to, or undefined for a key that has nothing to do with it. */
export function widthAfterKey(key: string, width: number): number | undefined {
  switch (key) {
    case 'ArrowLeft':
      return withinLimits(width - 1);
    case 'ArrowRight':
      return withinLimits(width + 1);
    case 'Home':
      return briefWidths.least;
    case 'End':
      return briefWidths.most;
    case 'Enter':
      return briefWidths.usual;
    default:
      return undefined;
  }
}
