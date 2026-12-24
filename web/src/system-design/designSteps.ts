export interface DesignStep {
  name: string;
  /** What you have at the end of the step. */
  result: string;
}

/** The way through any design. The Lesson teaches these steps, and its headings use their names. */
export const designSteps: readonly DesignStep[] = [
  {
    name: 'Agree what it does',
    result: 'What people can do with it, what must never go wrong, and what you leave out.',
  },
  {
    name: 'Size it',
    result: 'Requests a second at the peak, data in a year, and which number is the big one.',
  },
  {
    name: 'Name the data and the calls',
    result: 'What you store, who asks for what, and a quick way to find it.',
  },
  {
    name: 'Draw the simplest design that works',
    result: 'A few boxes, and a path through them for every call.',
  },
  {
    name: 'Break it',
    result: 'What gives way first, what the repair costs, and what you’d watch.',
  },
];

/** The Lesson that takes one design through every step. */
export const designStepsLessonId = 'system-five-steps';
