import { z } from 'zod/mini';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import type { StepNumber } from '../system-design/StepSection.tsx';
import { interviews } from './catalog.ts';
import { stepNumbers, type AnswerPoint, type Interview, type PracticeLink } from './interview.ts';

/** What the player wrote and checked off in one System design interview. */
export interface Answers {
  /** What they wrote, by step. */
  texts: Readonly<Partial<Record<StepNumber, string | undefined>>>;
  /** The steps where they've looked at the good answer. */
  compared: readonly StepNumber[];
  /** The ids of the points they had too. */
  had: readonly string[];
}

export const noAnswers: Answers = { texts: {}, compared: [], had: [] };

export type AnswerAction =
  | { type: 'write'; step: StepNumber; text: string }
  | { type: 'compare'; step: StepNumber }
  | { type: 'tick'; point: string; isHad: boolean }
  | { type: 'start again' };

export function answer(answers: Answers, action: AnswerAction): Answers {
  switch (action.type) {
    case 'write':
      return { ...answers, texts: { ...answers.texts, [action.step]: action.text } };
    case 'compare':
      return { ...answers, compared: [...new Set([...answers.compared, action.step])] };
    case 'tick': {
      const others = answers.had.filter((id) => id !== action.point);
      return { ...answers, had: action.isHad ? [...others, action.point] : others };
    }
    case 'start again':
      return noAnswers;
  }
}

export const isStarted = ({ texts, compared }: Answers): boolean =>
  compared.length > 0 || Object.values(texts).some((text) => text?.trim());

export const isFinished = ({ compared }: Answers): boolean =>
  stepNumbers.every((step) => compared.includes(step));

/** The first step that hasn't been compared yet. Null at the end. */
export const nextStep = ({ compared }: Answers): StepNumber | null =>
  stepNumbers.find((step) => !compared.includes(step)) ?? null;

/** The points that weren't checked off, in the order of the steps. */
export function missedPoints({ steps }: Interview, { had }: Answers): readonly AnswerPoint[] {
  return stepNumbers.flatMap((step) => steps[step].points).filter(({ id }) => !had.includes(id));
}

export interface PracticeTopic {
  practice: PracticeLink;
  /** What the player missed and can learn there. */
  points: readonly AnswerPoint[];
}

/** What the player missed, by the page that explains it. The page that explains most comes first. */
export function toPractice(interview: Interview, answers: Answers): readonly PracticeTopic[] {
  const missed = missedPoints(interview, answers);
  const pages = new Map(missed.map(({ practice }) => [practice.href, practice]));
  return [...pages.values()]
    .map((practice) => ({
      practice,
      points: missed.filter((point) => point.practice.href === practice.href),
    }))
    .sort((a, b) => b.points.length - a.points.length);
}

const stepSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
const answersSchema = z.object({
  texts: z.partial(
    z.object({ 1: z.string(), 2: z.string(), 3: z.string(), 4: z.string(), 5: z.string() }),
  ),
  compared: z.array(stepSchema),
  had: z.array(z.string()),
});

const keyOf = (interviewId: string) => `debuggery.interviews.${interviewId}`;

/** Where the player left off. Unreadable data counts as nothing saved. */
export function loadAnswers(store: KeyValueStore, interviewId: string): Answers {
  try {
    const saved: unknown = JSON.parse(store.getItem(keyOf(interviewId)) ?? 'null');
    const parsed = answersSchema.safeParse(saved);
    return parsed.success ? parsed.data : noAnswers;
  } catch {
    return noAnswers;
  }
}

export function startedInterviewIds(store: KeyValueStore): string[] {
  return interviews.map(({ id }) => id).filter((id) => isStarted(loadAnswers(store, id)));
}

/** The ones that were started, and have a step left to compare. */
export function unfinishedInterviewIds(store: KeyValueStore): string[] {
  return startedInterviewIds(store).filter((id) => !isFinished(loadAnswers(store, id)));
}

/** Part of starting the whole site over. */
export function forgetInterviews(store: KeyValueStore): void {
  for (const { id } of interviews) saveAnswers(store, id, noAnswers);
}

/** If storage is full or blocked, the answers only last for this visit. */
export function saveAnswers(store: KeyValueStore, interviewId: string, answers: Answers): void {
  try {
    store.setItem(keyOf(interviewId), JSON.stringify(answers));
  } catch {
    // What's on the page is still right.
  }
}
