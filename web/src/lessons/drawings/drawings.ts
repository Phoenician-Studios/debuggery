import type { Walkthrough } from '../../steps/scene.ts';
import { authorizationCode } from './authorizationCode.ts';
import { damagedCello } from './damagedCello.ts';
import { deadlock } from './deadlock.ts';
import { eventLoop } from './eventLoop.ts';
import { freeHours } from './freeHours.ts';
import { lostUpdate } from './lostUpdate.ts';

/** The drawings that a lesson's text can ask for by name, in a `walkthrough` block. */
export const lessonDrawings: Readonly<Record<string, Walkthrough>> = {
  'lost-update': lostUpdate,
  deadlock,
  'damaged-cello': damagedCello,
  'event-loop': eventLoop,
  'free-hours': freeHours,
  'authorization-code': authorizationCode,
};

export function findDrawing(name: string): Walkthrough {
  const drawing = lessonDrawings[name];
  if (!drawing) throw new Error(`There’s no drawing called ${name}`);
  return drawing;
}
