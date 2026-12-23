import type { KeyValueStore } from '../bug-hunt/progress.ts';
import type { Depth } from '../lessons/tracks.ts';

interface DepthInfo {
  id: Depth;
  name: string;
  /** Helps the reader choose. */
  about: string;
}

/** From the first steps in a subject to its hardest parts. */
export const depths: readonly DepthInfo[] = [
  {
    id: 'basics',
    name: 'Basics',
    about: 'You’re new to the subject. If you can write a loop and a function, you’re ready.',
  },
  {
    id: 'everyday',
    name: 'Everyday work',
    about: 'You know the basics and want what comes up in most weeks on the job.',
  },
  {
    id: 'deep',
    name: 'Hard parts',
    about: 'You use it already and want what goes wrong under load, at scale or once in a while.',
  },
];

export function depthName(id: Depth): string {
  return depths.find((depth) => depth.id === id)?.name ?? id;
}

const depthKey = 'debuggery.learn.depth';

/** The depth the reader chose last, or undefined when they want to see everything. */
export function readSavedDepth(store: KeyValueStore): Depth | undefined {
  const saved = store.getItem(depthKey);
  return depths.find(({ id }) => id === saved)?.id;
}

export function saveDepth(store: KeyValueStore, depth: Depth | undefined): void {
  store.setItem(depthKey, depth ?? 'all');
}
