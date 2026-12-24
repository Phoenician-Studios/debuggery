import type { StepNumber } from '../system-design/StepSection.tsx';

/** Where a player can learn or practice something. */
export interface PracticeLink {
  name: string;
  href: string;
}

/** One thing a strong answer covers. */
export interface AnswerPoint {
  /** Unique within its interview. Saved with the player's answers, so don't rename it. */
  id: string;
  text: string;
  why: string;
  practice: PracticeLink;
}

interface FollowUp {
  question: string;
  answer: string;
}

export interface InterviewStep {
  /** What the interviewer says to start it. */
  prompt: string;
  minutes: number;
  points: readonly AnswerPoint[];
  /** Another choice that would also be good, and what it costs. */
  alternative?: string;
  followUps: readonly FollowUp[];
}

/** What a list needs to know about a System design interview. */
export interface InterviewSummary {
  id: string;
  title: string;
  /** What the interviewer asks for, in one or two sentences. */
  question: string;
}

/** An open design question, answered in the player's own words. */
export interface Interview extends InterviewSummary {
  /** One for each design step, in their order. */
  steps: Readonly<Record<StepNumber, InterviewStep>>;
  commonMistakes: readonly string[];
}

export const stepNumbers: readonly StepNumber[] = [1, 2, 3, 4, 5];

export const minutesOf = ({ steps }: Interview): number =>
  stepNumbers.reduce((sum, number) => sum + steps[number].minutes, 0);
