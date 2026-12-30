import { handbook } from './handbook.ts';
import { winterTimetable } from './timetable.ts';

/** What the model reads before the conversation. */
export function writeInstructions(): string {
  return [
    'You help people who want to take one of our ferries. Respond in the language they write in.',
    "If you can't find something below, say so and give them our phone number, 555 0134.",
    'Each question ends with the time it was sent. All of our times are in UTC.',
    handbook,
    winterTimetable(),
  ].join('\n\n');
}
