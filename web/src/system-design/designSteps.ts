export interface DesignStep {
  /** What people call it in a meeting or an interview. */
  name: string;
  /** What you do in it. */
  action: string;
  /** What you have at the end of the step. */
  result: string;
}

/** The way through any design. The Lesson teaches these steps, and its headings use their names. */
export const designSteps: readonly DesignStep[] = [
  {
    name: 'Requirements',
    action: 'agree what it does',
    result: 'What people can do with it, what must never go wrong, and what you leave out.',
  },
  {
    name: 'Rough numbers',
    action: 'size it',
    result: 'Requests a second at the peak, data in a year, and which number decides the design.',
  },
  {
    name: 'API and data',
    action: 'name the calls and what they need',
    result: 'Who asks for what, what you store, and a quick way to find it.',
  },
  {
    name: 'Overall design',
    action: 'draw the simplest one that works',
    result: 'A few boxes, and a path through them for every call.',
  },
  {
    name: 'Bottlenecks and trade-offs',
    action: 'break it',
    result: 'What gives way first, what the repair costs, and what you’d watch.',
  },
];

/** A step by its number, as people count: 1 is Requirements. */
export function findDesignStep(number: number): DesignStep {
  const step = designSteps[number - 1];
  if (!step) throw new Error(`There is no design step ${number}`);
  return step;
}

/** The Lesson that takes one design through every step. */
export const designStepsLessonId = 'system-five-steps';
