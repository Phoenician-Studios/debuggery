import { useEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { interviewPracticeHref, lessonHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { designStepsLessonId, findDesignStep } from '../system-design/designSteps.ts';
import { FoldingStep, goToStep, type StepNumber } from '../system-design/StepSection.tsx';
import {
  answer,
  isFinished,
  isStarted,
  loadAnswers,
  nextStep,
  saveAnswers,
  type AnswerAction,
} from './answers.ts';
import { InterviewEnd } from './InterviewEnd.tsx';
import { minutesOf, stepNumbers, type Interview } from './interview.ts';
import { StartAgain } from './StartAgain.tsx';
import { StepAnswer } from './StepAnswer.tsx';
import '../practice/practice.css';
import './interviews.css';

interface InterviewScreenProps {
  interview: Interview;
  store: ClearableStore;
}

/** One open question, answered a design step at a time. */
export function InterviewScreen({ interview, store }: InterviewScreenProps) {
  const headingRef = usePageHeading();
  const [answers, dispatch] = useReducer(answer, store, (saved) =>
    loadAnswers(saved, interview.id),
  );
  const [openStep, setOpenStep] = useState<StepNumber | null>(() => nextStep(answers));
  const endRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => saveAnswers(store, interview.id, answers), [store, interview, answers]);

  /** Folding a long step moves everything below it, so the page does that before it scrolls. */
  function goTo(step: StepNumber | null) {
    flushSync(() => setOpenStep(step));
    if (step !== null) return goToStep(step);
    endRef.current?.focus({ preventScroll: true });
    endRef.current?.scrollIntoView();
  }

  function startAgain() {
    dispatch({ type: 'start again' } satisfies AnswerAction);
    goTo(1);
  }

  const finished = isFinished(answers);
  return (
    <div className="interview">
      <a className="back-link" href={interviewPracticeHref}>
        ← Interview practice
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {interview.title}
      </h1>
      <p className="interview__question">{interview.question}</p>
      <p>
        In an interview you’d have about {minutesOf(interview)} minutes, and you’d do most of the
        talking. Say your answer out loud, write down the main points, and then compare. It follows
        the <a href={lessonHref(designStepsLessonId)}>five steps for any design</a>. Nothing is
        scored. You can stop after any step, and what you write stays in this browser.
      </p>
      {stepNumbers.map((step) => {
        const isCompared = answers.compared.includes(step);
        // The last step leads back to one that was skipped, if there is any.
        const next = step < 5 ? stepNumbers[step] : nextStep(answers);
        return (
          <FoldingStep
            key={step}
            number={step}
            note={`${interview.steps[step].minutes} min${isCompared ? ' · Compared' : ''}`}
            isOpen={openStep === step}
            onToggle={(isOpen) => setOpenStep((open) => openAfter(open, step, isOpen))}
            isDone={isCompared}
          >
            <StepAnswer
              step={interview.steps[step]}
              result={findDesignStep(step).result}
              text={answers.texts[step] ?? ''}
              isCompared={isCompared}
              had={answers.had}
              onWrite={(text) => dispatch({ type: 'write', step, text })}
              onCompare={() => dispatch({ type: 'compare', step })}
              onTick={(point, isHad) => dispatch({ type: 'tick', point, isHad })}
            />
            {isCompared && (
              <button type="button" className="button" onClick={() => goTo(next ?? null)}>
                Next: {next ? findDesignStep(next).name : 'Your interview'}
              </button>
            )}
          </FoldingStep>
        );
      })}
      {finished && (
        <InterviewEnd interview={interview} answers={answers} store={store} headingRef={endRef} />
      )}
      {isStarted(answers) && <StartAgain onStartAgain={startAgain} />}
    </div>
  );
}

/** Opening one step closes the others. Closing one only counts when it's the open one. */
function openAfter(open: StepNumber | null, step: StepNumber, isOpen: boolean): StepNumber | null {
  if (isOpen) return step;
  return open === step ? null : open;
}
