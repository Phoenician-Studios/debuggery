import type { Box, Scene, Walkthrough } from '../../steps/scene.ts';

const labels = ['running', 'microtasks', 'timers', 'printed'];
const labelSpan = 2;
const jobSpan = 1.5;
const firstColumn = 1.85;

interface Moment {
  running?: string;
  microtasks?: readonly string[];
  timers?: readonly string[];
  printed?: readonly number[];
  /** The job that has just been added to a queue. */
  added?: string;
}

/** What runs now, what waits in the two queues, and the numbers printed so far. */
function sceneAt({ running, microtasks = [], timers = [], printed = [], added }: Moment): Scene {
  const job = (id: string, position: number, row: number): Box => ({
    id,
    text: id,
    column: firstColumn + position * jobSpan,
    row,
    span: jobSpan,
    look: id === running ? 'current' : id === added ? 'changed' : 'plain',
  });
  return {
    boxes: [
      ...labels.map((text, row): Box => ({
        id: `${text} label`,
        text,
        column: 0,
        row,
        span: labelSpan,
        look: 'empty',
      })),
      ...(running === undefined ? [] : [job(running, 0, 0)]),
      ...microtasks.map((id, position) => job(id, position, 1)),
      ...timers.map((id, position) => job(id, position, 2)),
      ...printed.map((line, position): Box => ({
        id: `printed ${position}`,
        text: `${line}`,
        column: firstColumn - 0.25 + position,
        row: 3,
        look: position === printed.length - 1 && added === undefined ? 'changed' : 'plain',
      })),
    ],
  };
}

export const eventLoop: Walkthrough = {
  title: 'The same example, one job at a time',
  steps: [
    {
      says: 'The script runs first. Everything else has to wait until it’s finished.',
      scene: sceneAt({ running: 'script' }),
    },
    {
      says: 'It sets a timer for 0 milliseconds. The callback goes into the ordinary queue, where timers wait.',
      scene: sceneAt({ running: 'script', timers: ['timer'], added: 'timer' }),
    },
    {
      says: 'The promise is finished already, but its callback still has to wait, in the microtask queue.',
      scene: sceneAt({
        running: 'script',
        microtasks: ['promise'],
        timers: ['timer'],
        added: 'promise',
      }),
    },
    {
      says: 'The script calls work, which prints 1 and gets to its await. The rest of it joins the microtasks.',
      scene: sceneAt({
        running: 'script',
        microtasks: ['promise', 'work'],
        timers: ['timer'],
        printed: [1],
        added: 'work',
      }),
    },
    {
      says: 'The script prints 2, and that was its last line.',
      scene: sceneAt({
        running: 'script',
        microtasks: ['promise', 'work'],
        timers: ['timer'],
        printed: [1, 2],
      }),
    },
    {
      says: 'Microtasks go before timers. The promise’s callback has waited longest, so it runs and prints a 3.',
      scene: sceneAt({
        running: 'promise',
        microtasks: ['work'],
        timers: ['timer'],
        printed: [1, 2, 3],
      }),
    },
    {
      says: 'There’s another microtask, so the timer keeps waiting. The rest of work runs and prints the other 3.',
      scene: sceneAt({ running: 'work', timers: ['timer'], printed: [1, 2, 3, 3] }),
    },
    {
      says: 'No microtasks are left. Now the timer gets its turn and prints 4.',
      scene: sceneAt({ running: 'timer', printed: [1, 2, 3, 3, 4] }),
    },
  ],
};
