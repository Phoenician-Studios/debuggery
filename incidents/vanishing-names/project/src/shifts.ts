export const shiftNames = ['morning', 'lunch', 'evening'] as const;
export type ShiftName = (typeof shiftNames)[number];

/** Who is on each shift of one day. */
export type Shifts = Record<ShiftName, string[]>;

export interface Change {
  action: 'add' | 'remove';
  volunteer: string;
  shift: ShiftName;
}

/** The same shifts with one change made. Adding someone who's already there does nothing. */
export function applyChange(shifts: Shifts, { action, volunteer, shift }: Change): Shifts {
  const others = shifts[shift].filter((name) => name !== volunteer);
  return { ...shifts, [shift]: action === 'add' ? [...others, volunteer] : others };
}

/** `added Mei to morning` */
export function describeChange({ action, volunteer, shift }: Change): string {
  return action === 'add' ? `added ${volunteer} to ${shift}` : `removed ${volunteer} from ${shift}`;
}
