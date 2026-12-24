import { useEffect, useId, useRef, type Ref } from 'react';
import { PartHeading } from '../parts/PartHeading.tsx';
import type { DesignStep } from '../system-design/designSteps.ts';
import type { InterviewStep } from './interview.ts';

interface StepAnswerProps {
  step: InterviewStep;
  /** What any design has at the end of this step. */
  result: DesignStep['result'];
  text: string;
  isCompared: boolean;
  /** The ids of the points the player had too. */
  had: readonly string[];
  onWrite: (text: string) => void;
  onCompare: () => void;
  onTick: (point: string, isHad: boolean) => void;
}

/** What the interviewer asks, room for an answer, and later a strong answer to compare it with. */
export function StepAnswer(props: StepAnswerProps) {
  const { step, result, text, isCompared, onWrite, onCompare } = props;
  const id = useId();
  const promptRef = useRef<HTMLParagraphElement>(null);
  const strongRef = useRef<HTMLHeadingElement>(null);
  const hasJustCompared = useRef(false);
  useEffect(() => {
    // The button that had focus is gone, so the strong answer takes it. The question and the
    // player's own answer come before it, and stay in view to compare with.
    if (!hasJustCompared.current) return;
    hasJustCompared.current = false;
    strongRef.current?.focus({ preventScroll: true });
    promptRef.current?.scrollIntoView();
  }, [isCompared]);

  function compare() {
    hasJustCompared.current = true;
    onCompare();
  }

  return (
    <>
      <p className="interview__prompt" ref={promptRef}>
        <span className="visually-hidden">The interviewer says: </span>“{step.prompt}”
      </p>
      {isCompared ? (
        <Comparison {...props} strongRef={strongRef} />
      ) : (
        <>
          <p id={`${id}-result`} className="interview__result">
            <b>What you want at the end of this step:</b> {result}
          </p>
          <label htmlFor={id}>Your answer</label>
          <textarea
            id={id}
            aria-describedby={`${id}-result`}
            rows={6}
            value={text}
            onChange={(event) => onWrite(event.target.value)}
          />
          <div className="interview__compare">
            <button type="button" className="button" onClick={compare}>
              Compare with a strong answer
            </button>
            <p>Said it out loud? Then compare.</p>
          </div>
        </>
      )}
    </>
  );
}

type ComparisonProps = Pick<StepAnswerProps, 'step' | 'text' | 'had' | 'onTick'> & {
  strongRef: Ref<HTMLHeadingElement>;
};

function Comparison({ step, text, had, onTick, strongRef }: ComparisonProps) {
  const written = text.trim();
  return (
    <>
      <div className="interview__sides" data-only-strong={written === ''}>
        {written && (
          <section>
            <PartHeading kind="task" level={3}>
              Your answer
            </PartHeading>
            <p className="interview__own">{written}</p>
          </section>
        )}
        <section>
          <PartHeading kind="answer" level={3} ref={strongRef} tabIndex={-1}>
            A strong answer
          </PartHeading>
          <fieldset className="interview__points">
            <legend>Tick what you had too.</legend>
            {step.points.map((point) => (
              <Point
                key={point.id}
                text={point.text}
                why={point.why}
                isHad={had.includes(point.id)}
                onTick={(isHad) => onTick(point.id, isHad)}
              />
            ))}
          </fieldset>
          {step.alternative && (
            <p>
              <b>Another good choice.</b> {step.alternative}
            </p>
          )}
        </section>
      </div>
      <PartHeading kind="clue" level={3}>
        What the interviewer might ask next
      </PartHeading>
      {step.followUps.map(({ question, answer }) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </>
  );
}

interface PointProps {
  text: string;
  why: string;
  isHad: boolean;
  onTick: (isHad: boolean) => void;
}

function Point({ text, why, isHad, onTick }: PointProps) {
  const id = useId();
  return (
    <div className="interview__point">
      <input
        type="checkbox"
        id={id}
        checked={isHad}
        aria-describedby={`${id}-why`}
        onChange={(event) => onTick(event.target.checked)}
      />
      <label htmlFor={id}>{text}</label>
      <p id={`${id}-why`}>{why}</p>
    </div>
  );
}
