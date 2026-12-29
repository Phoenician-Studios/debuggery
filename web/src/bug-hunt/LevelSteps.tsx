import type { RoundStage } from '../line-hunt/line.ts';
import { StepList } from '../StepList.tsx';
import { scoringRules } from './scoring.ts';

interface LevelStepsProps {
  stage: Exclude<RoundStage, 'solved'>;
  canWriteFix: boolean;
  isScored: boolean;
}

/** What to do on a Level: find the line, then fix it. */
export function LevelSteps({ stage, canWriteFix, isScored }: LevelStepsProps) {
  const steps = [
    {
      name: 'Find the line with the bug',
      how: `Compare the bug report with the code. If you’re not sure, inspect a value from when the code ran${isScored ? `, for ${scoringRules.perProbe} points` : ''}.`,
    },
    {
      name: 'Fix it',
      how: canWriteFix
        ? 'Write the fix yourself or pick one. Hidden tests check it.'
        : 'Pick the fix that passes the hidden tests.',
    },
  ];
  return <StepList steps={steps} currentIndex={stage === 'find-the-line' ? 0 : 1} />;
}
