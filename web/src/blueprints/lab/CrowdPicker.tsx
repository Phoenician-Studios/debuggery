import type { ReactNode } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';

interface CrowdPickerProps {
  /** Any rush of this lab, such as "evening". */
  rush: string;
  isOwn: boolean;
  onChoose: (isOwn: boolean) => void;
  /** The settings of the player's own crowd. */
  children: ReactNode;
}

/** Chooses between the two set rushes, which count, and a crowd of the player's own. */
export function CrowdPicker({ rush, isOwn, onChoose, children }: CrowdPickerProps) {
  return (
    <Decision
      name="Who comes"
      about="Only the crowds in the brief can solve the lab. Your own is for finding out where a design stops working."
    >
      <Choice name="crowd" isChosen={!isOwn} onChoose={() => onChoose(false)}>
        The {rush} in the brief
      </Choice>
      <Choice name="crowd" isChosen={isOwn} onChoose={() => onChoose(true)}>
        My own crowd
      </Choice>
      {isOwn && children}
    </Decision>
  );
}
