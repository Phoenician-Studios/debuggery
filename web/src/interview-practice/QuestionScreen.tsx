import { useEffect, useRef, useState } from 'react';
import type { PracticeQuestion } from '../catalog/practiceQuestion.ts';
import { subjectName } from '../catalog/questions.ts';
import type { SelfMark } from '../explain-it/selfMarks.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';

interface QuestionScreenProps {
  question: PracticeQuestion;
  /** The page it was opened from. The last question leads back there. */
  home: { name: string; href: string };
  /** The question after this one. Undefined for the last. */
  nextHref: string | undefined;
  /** Called when the player goes on, with how their answer went. A skipped question has no mark. */
  onLeave: (mark?: SelfMark) => void;
}

/** One question to answer out loud. The points stay closed until the player asks for them. */
export function QuestionScreen({ question, home, nextHref, onLeave }: QuestionScreenProps) {
  const headingRef = usePageHeading('Interview practice');
  const [isOpen, setIsOpen] = useState(false);
  const pointsRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // The button that had focus is gone by now.
    if (isOpen) pointsRef.current?.focus({ preventScroll: true });
  }, [isOpen]);
  const onwardHref = nextHref ?? home.href;

  return (
    <article className="question">
      <a className="back-link" href={home.href}>
        ← {home.name}
      </a>
      <p className="question__subject">{subjectName(question.subject)}</p>
      <h1 ref={headingRef} tabIndex={-1} dangerouslySetInnerHTML={{ __html: question.question }} />
      {isOpen ? (
        <>
          <section className="question__points" aria-labelledby="points-heading">
            <PartHeading kind="answer" level={2} id="points-heading" ref={pointsRef} tabIndex={-1}>
              What a good answer covers
            </PartHeading>
            <ul className="prose">
              {question.points.map((point) => (
                <li key={point} dangerouslySetInnerHTML={{ __html: point }} />
              ))}
            </ul>
            <p>
              The whole explanation: <a href={question.href}>{question.title}</a>
            </p>
          </section>
          <div className="answer-marks">
            <p>Did you cover the points?</p>
            <a className="button" href={onwardHref} onClick={() => onLeave('had')}>
              Yes, most of them
            </a>
            <a className="button button--quiet" href={onwardHref} onClick={() => onLeave('again')}>
              Ask me again later
            </a>
          </div>
        </>
      ) : (
        <>
          <p>Answer out loud first.</p>
          <div className="answer-marks">
            <button type="button" className="button" onClick={() => setIsOpen(true)}>
              Show the points
            </button>
            <a className="button button--quiet" href={onwardHref} onClick={() => onLeave()}>
              Skip
            </a>
          </div>
        </>
      )}
    </article>
  );
}
