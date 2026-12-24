import { z } from 'zod/mini';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

const jobIds = ['frontend', 'backend', 'fullStack'] as const;
const stackIds = ['react', 'angular', 'java', 'typescript', 'python'] as const;

export type JobId = (typeof jobIds)[number];
export type StackId = (typeof stackIds)[number];

interface Stack {
  id: StackId;
  name: string;
}

interface Job {
  id: JobId;
  name: string;
  /** What the job is done in. It decides which items of the list count. */
  stacks: readonly [Stack, ...Stack[]];
}

export const jobs: readonly Job[] = [
  {
    id: 'frontend',
    name: 'Frontend',
    stacks: [
      { id: 'react', name: 'React' },
      { id: 'angular', name: 'Angular' },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    stacks: [
      { id: 'java', name: 'Java and Spring' },
      { id: 'typescript', name: 'TypeScript' },
      { id: 'python', name: 'Python' },
    ],
  },
  {
    id: 'fullStack',
    name: 'Full stack',
    stacks: [
      { id: 'typescript', name: 'TypeScript and React' },
      { id: 'java', name: 'Java, Spring and React' },
    ],
  },
];

export const dayCounts = [1, 3, 7, 14] as const;
export const dailyMinutes = [30, 60, 120] as const;

const choiceSchema = z.object({
  job: z.enum(jobIds),
  stack: z.enum(stackIds),
  days: z.literal(dayCounts),
  minutesPerDay: z.literal(dailyMinutes),
});

/** What somebody says about their interview. The plan follows from it. */
export type PlanChoice = z.infer<typeof choiceSchema>;

export const firstChoice: PlanChoice = {
  job: 'backend',
  stack: 'java',
  days: 7,
  minutesPerDay: 60,
};

export function findJob(id: JobId): Job {
  const job = jobs.find((each) => each.id === id);
  if (!job) throw new Error(`There is no job called ${id}`);
  return job;
}

/** Keeps the stack when the other job has it too. */
export function withJob(choice: PlanChoice, id: JobId): PlanChoice {
  const { stacks } = findJob(id);
  const { id: stack } = stacks.find((each) => each.id === choice.stack) ?? stacks[0];
  return { ...choice, job: id, stack };
}

export function stackName({ job, stack }: PlanChoice): string {
  return findJob(job).stacks.find(({ id }) => id === stack)?.name ?? stack;
}

export const daysAsText = (days: number) => (days === 1 ? '1 day' : `${days} days`);

export function timeAsText(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  return minutes === 60 ? '1 hour' : `${minutes / 60} hours`;
}

/** As in "Backend with Java and Spring, 7 days, about 1 hour a day". */
export function choiceAsText(choice: PlanChoice): string {
  const { job, days, minutesPerDay } = choice;
  const time = `about ${timeAsText(minutesPerDay)} a day`;
  return `${findJob(job).name} with ${stackName(choice)}, ${daysAsText(days)}, ${time}`;
}

const key = 'debuggery.interview-plan';

/** Null without a plan, and when what's saved can't be read. */
export function loadChoice(store: KeyValueStore): PlanChoice | null {
  try {
    const parsed = choiceSchema.safeParse(JSON.parse(store.getItem(key) ?? 'null'));
    if (!parsed.success) return null;
    const { job, stack } = parsed.data;
    return findJob(job).stacks.some(({ id }) => id === stack) ? parsed.data : null;
  } catch {
    return null;
  }
}

/** If storage is full or blocked, the plan only lasts for this visit. */
export function saveChoice(store: KeyValueStore, choice: PlanChoice | null): void {
  try {
    store.setItem(key, JSON.stringify(choice));
  } catch {
    // What's on the page is still right.
  }
}
