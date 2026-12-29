import { useState } from 'react';
import type { Probe } from '../levels/recording.ts';

export interface PointedProbe {
  /** The Probe under the mouse, or else the one that has focus. */
  probe: Probe | null;
  hover: (probe: Probe | null) => void;
  focus: (probe: Probe | null) => void;
}

/** The Probe the player points at in a list, so its line can be marked in the code. */
export function usePointedProbe(): PointedProbe {
  const [hovered, hover] = useState<Probe | null>(null);
  const [focused, focus] = useState<Probe | null>(null);
  return { probe: hovered ?? focused, hover, focus };
}
