import { StepList, type Step } from '../StepList.tsx';
import type { Stage } from './investigation.ts';

const steps: (Step & { stage: Stage })[] = [
  {
    stage: 'find-the-cause',
    name: 'Find the cause',
    how: 'Look through the evidence, then select the line of code that lets this happen.',
  },
  {
    stage: 'pick-the-fix',
    name: 'Pick a fix',
    how: 'Only one of them fixes the cause, and the hidden tests know which.',
  },
  {
    stage: 'prevent-it',
    name: 'Stop the next one',
    how: 'More than one answer is worth doing. Pick the one you’d do first.',
  },
];

/** The three steps, with the one the player is on. */
export function Steps({ stage }: { stage: Stage }) {
  const currentIndex =
    stage === 'resolved' ? steps.length : steps.findIndex((step) => step.stage === stage);
  return <StepList steps={steps} currentIndex={currentIndex} />;
}
