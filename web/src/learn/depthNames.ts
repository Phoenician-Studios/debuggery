import type { Depth } from './depth.ts';

/** What the site calls each depth. */
export const depthNames: Readonly<Record<Depth, string>> = {
  basics: 'Basics',
  everyday: 'Everyday work',
  deep: 'Hard parts',
};
