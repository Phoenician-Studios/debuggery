import { handbook } from './handbook.ts';
import { winterTimetable } from './timetable.ts';

/** What the model reads before the conversation. */
export function writeInstructions(now: Date): string {
  return [
    `It is ${now.toISOString().slice(0, 16)}Z. All of our times are in UTC.`,
    'You help people who want to take one of our ferries. Respond in the language they write in.',
    "If you can't find something below, say so and give them our phone number, 555 0134.",
    handbook,
    winterTimetable(),
  ].join('\n\n');
}
