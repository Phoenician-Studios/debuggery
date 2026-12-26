import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { lessonHref } from '../../addresses/hrefs.ts';
import { designStepsLessonId } from '../../system-design/designSteps.ts';
import { FoldingStep, goToStep } from '../../system-design/StepSection.tsx';
import { useControlStyle, useIsTakenOver } from '../../useIsTakenOver.ts';

interface BriefProps {
  /** After a run the player is busy with the design, so what they've read folds away. */
  hasRun: boolean;
  requirements: ReactNode;
  numbers: ReactNode;
  calls: ReactNode;
  /** Goes to the design, past anything that hasn't been read. */
  onSkip: () => void;
}

/** The steps to read. The other two are where the player works. */
type ReadingStep = 1 | 2 | 3;

/** The first three design steps: everything to work out on paper before running a design. */
export function Brief({ hasRun, requirements, numbers, calls, onSkip }: BriefProps) {
  const controlStyle = useControlStyle();
  const isTakenOver = useIsTakenOver();
  // In a page that the build wrote, somebody may be reading the first step.
  const [open, setOpen] = useState<readonly ReadingStep[]>(hasRun && isTakenOver ? [] : [1]);
  const [hadRun, setHadRun] = useState(hasRun);
  if (hasRun !== hadRun) {
    setHadRun(hasRun);
    setOpen(hasRun ? [] : [1]);
  }

  const toggle = (step: ReadingStep, isOpen: boolean) =>
    setOpen((steps) => [...steps.filter((other) => other !== step), ...(isOpen ? [step] : [])]);

  const stepProps = (step: ReadingStep, next: ReadingStep | null) => ({
    number: step,
    isOpen: open.includes(step),
    onToggle: (isOpen: boolean) => toggle(step, isOpen),
    onNext: () => {
      // Folding a long step moves everything below it, so the page has to do that before it scrolls.
      flushSync(() => {
        toggle(step, false);
        if (next !== null) toggle(next, true);
      });
      if (next === null) onSkip();
      else goToStep(next);
    },
  });

  return (
    <div className="blueprint__brief">
      <p>
        This follows the <a href={lessonHref(designStepsLessonId)}>five steps for any design</a>.
        You can skip any of them.
      </p>
      <button type="button" className="text-button" style={controlStyle} onClick={onSkip}>
        Go straight to the design
      </button>
      <FoldingStep {...stepProps(1, 2)}>{requirements}</FoldingStep>
      <FoldingStep {...stepProps(2, 3)}>{numbers}</FoldingStep>
      <FoldingStep {...stepProps(3, null)}>{calls}</FoldingStep>
    </div>
  );
}
