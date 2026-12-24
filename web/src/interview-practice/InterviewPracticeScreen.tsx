import { reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { choiceAsText, type PlanChoice } from '../interview-plan/choice.ts';
import { interviews } from '../interviews/catalog.ts';
import {
  interviewHref,
  interviewPlanHref,
  learnHref,
  problemsHref,
} from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { QuestionSubject } from './question.ts';
import { SubjectChoice } from './SubjectChoice.tsx';

interface InterviewPracticeScreenProps {
  /** What the player's interview plan is for, if they've made one. */
  plan: PlanChoice | null;
  /** None means every subject. */
  chosen: readonly QuestionSubject[];
  onChoose: (chosen: QuestionSubject[]) => void;
  /** How many questions the chosen subjects have, and how many of those are marked for later. */
  questionCount: number;
  againCount: number;
  /** Every question about these subjects has just been asked. */
  isOver: boolean;
  startHref: string;
  onStart: () => void;
}

/** Where somebody with an interview coming up starts: questions to say out loud, code, reviews and designs. */
export function InterviewPracticeScreen({
  plan,
  chosen,
  onChoose,
  questionCount,
  againCount,
  isOver,
  startHref,
  onStart,
}: InterviewPracticeScreenProps) {
  const headingRef = usePageHeading();
  return (
    <div className="interview-practice">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Interview practice
      </h1>
      <p>
        Answer out loud, the way you would in the interview. Then compare your answer with the
        points a good one covers.
      </p>

      <section aria-labelledby="plan-heading">
        <h2 id="plan-heading">A plan until your interview</h2>
        <p>
          {plan
            ? `${choiceAsText(plan)}.`
            : 'Say what job it is and how many days you have. You get a list for each day.'}
        </p>
        <a className="button button--quiet" href={interviewPlanHref}>
          {plan ? 'Open your plan' : 'Make a plan'}&nbsp;→
        </a>
      </section>

      <section aria-labelledby="questions-heading">
        <h2 id="questions-heading">One question at a time</h2>
        <SubjectChoice chosen={chosen} onChange={onChoose} />
        <p className="interview-practice__amount" role="status">
          {isOver && 'That was the last one. '}
          {count(questionCount)}
          {againCount > 0 &&
            `, starting with the ${againCount === 1 ? 'one' : againCount} you marked to see again`}
          .
        </p>
        <a className="button" href={startHref} onClick={onStart}>
          {isOver ? 'Go through them again' : 'Start with a question'}&nbsp;→
        </a>
      </section>

      <section aria-labelledby="coding-heading">
        <h2 id="coding-heading">Coding interview</h2>
        <p>
          Write a small function and run it against tests, some of which you can’t see. Say your
          plan out loud before you type, and what it costs in time and memory when you’re done.
        </p>
        <a className="button button--quiet" href={problemsHref}>
          Go to the problems&nbsp;→
        </a>
      </section>

      <section aria-labelledby="review-heading">
        <h2 id="review-heading">Code review</h2>
        <p>
          Read a colleague’s pull request, comment on what you’d want to see fixed, and approve it
          or request changes. Then compare your review with a senior reviewer’s.
        </p>
        <a className="button button--quiet" href={reviewsHref}>
          Go to the code reviews&nbsp;→
        </a>
      </section>

      <section aria-labelledby="design-heading">
        <h2 id="design-heading">System design interview</h2>
        <p>One open question, as an interviewer would ask it. You answer in your own words.</p>
        {interviews.map(({ id, title, question }) => (
          <article key={id} className="interview-card">
            <h3 id={`${id}-heading`}>{title}</h3>
            <p>{question}</p>
            <a
              className="button button--quiet"
              href={interviewHref(id)}
              aria-describedby={`${id}-heading`}
            >
              Start the interview&nbsp;→
            </a>
          </article>
        ))}
      </section>
    </div>
  );
}

const count = (questions: number) => (questions === 1 ? '1 question' : `${questions} questions`);
