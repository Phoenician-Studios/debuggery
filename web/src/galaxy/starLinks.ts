import type { MouseEvent } from 'react';
import { isPlainClick } from './isPlainClick.ts';

export interface StarLinks {
  onHighlight: (levelId: string | null) => void;
  /** Flies to the star before opening it. Null when motion is off and links just open. */
  onTravel: ((levelId: string) => void) | null;
}

/** Points out a link's star on the map, and flies there before opening it. */
export function travelHandlers(levelId: string, { onHighlight, onTravel }: StarLinks) {
  return {
    onPointerEnter: () => onHighlight(levelId),
    onPointerLeave: () => onHighlight(null),
    onFocus: () => onHighlight(levelId),
    onBlur: () => onHighlight(null),
    onClick: (event: MouseEvent) => {
      if (!onTravel || !isPlainClick(event)) return;
      event.preventDefault();
      onTravel(levelId);
    },
  };
}
