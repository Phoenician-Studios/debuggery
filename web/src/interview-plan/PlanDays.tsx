import type { ReactNode } from 'react';
import { markOf, type SelfMarks } from '../interview-practice/selfMarks.ts';
import { planQuestionHref } from '../practice/practiceRoute.ts';
import { daysAsText, type PlanChoice } from './choice.ts';
import { isAnswered, type Finished } from './finished.ts';
import { currentDay, gapsFor, planFor, practiceLeft, questionsToRepeat } from './plan.ts';
import { minutesOfDay, minutesPerQuestion, type StudyDay, type Task } from './planDays.ts';
import type { PlanPage } from './planItems.ts';

interface PlanDaysProps {
  choice: PlanChoice;
  finished: Finished;
}

/** The plan itself, with the day that's next open and the others closed. */
export function PlanDays({ choice, finished }: PlanDaysProps) {
  const plan = planFor(choice);
  const current = currentDay(plan, finished);
  const { studyDays, hasReviewDay, isShort } = plan;
  const dayCount = studyDays.length + (hasReviewDay ? 1 : 0);
  return (
    <>
      {gapsFor(choice.job, choice.stack).map((gap) => (
        <p key={gap} className="plan__gap">
          {gap}
        </p>
      ))}
      {isShort && (
        <p className="plan__gap">
          That’s everything we have for this job, so the plan takes {daysAsText(dayCount)}.
        </p>
      )}
      {studyDays.map((day, index) => (
        <Day
          key={index}
          number={index + 1}
          minutes={minutesOfDay(day)}
          note={doneNote(day, finished)}
          isOpen={index === current}
        >
          <StudyList day={day} finished={finished} />
        </Day>
      ))}
      {hasReviewDay && (
        <ReviewDay
          number={dayCount}
          questions={questionsToRepeat(plan, finished.marks, choice.minutesPerDay)}
          marks={finished.marks}
          practice={practiceLeft(plan, finished)}
          isOpen={current === studyDays.length}
        />
      )}
      {!hasReviewDay && current === studyDays.length && <p role="status">You’ve done all of it.</p>}
    </>
  );
}

/** Counts the pages and their questions, because a day has both. */
function doneNote(day: StudyDay<PlanPage>, { isDone, marks }: Finished): string {
  const parts = day.flatMap(({ item }) => [
    isDone(item),
    ...(item.questionId ? [isAnswered(marks, item.questionId)] : []),
  ]);
  const count = parts.filter(Boolean).length;
  return count === 0 ? '' : `${count} of ${parts.length} done`;
}

interface DayProps {
  number: number;
  minutes: number;
  note?: string;
  isOpen: boolean;
  children: ReactNode;
}

function Day({ number, minutes, note, isOpen, children }: DayProps) {
  return (
    <details className="plan-day" open={isOpen}>
      <summary>
        <h2>Day {number}</h2>
        <span>
          {minutes > 0 && `About ${minutes} minutes`}
          {note && ` · ${note}`}
        </span>
      </summary>
      {children}
    </details>
  );
}

function StudyList({ day, finished }: { day: StudyDay<PlanPage>; finished: Finished }) {
  const withQuestion = day.flatMap(({ item }) => (item.questionId ? [item] : []));
  const isOnlyReading = day.every(({ item }) => item.activity === 'read');
  return (
    <>
      {isOnlyReading && (
        <p>
          Only reading today, so the questions at the end are your practice. Say each answer out
          loud before you open its points.
        </p>
      )}
      <ol className="plan-list">
        {day.map((task) => (
          <TaskRow key={task.item.id} task={task} isDone={finished.isDone(task.item)} />
        ))}
      </ol>
      {withQuestion.length > 0 && (
        <>
          <h3>Then answer out loud, {minutesPerQuestion} minutes each</h3>
          <QuestionList pages={withQuestion} marks={finished.marks} />
        </>
      )}
    </>
  );
}

function TaskRow({ task, isDone }: { task: Task<PlanPage>; isDone: boolean }) {
  const { item, minutes, isContinued, isFinished } = task;
  return (
    <li data-done={isDone}>
      <span className="plan-list__action">{isContinued ? 'Continue' : item.action}</span>
      <a href={item.href}>{item.title}</a>
      <span className="plan-list__note">
        {isDone ? 'Done' : `${minutes} min${isFinished ? '' : ', the rest tomorrow'}`}
      </span>
    </li>
  );
}

interface QuestionListProps {
  pages: readonly PlanPage[];
  marks: SelfMarks;
}

function QuestionList({ pages, marks }: QuestionListProps) {
  return (
    <ul className="plan-questions">
      {pages.map(({ questionId = '', title }) => (
        <li key={questionId}>
          <QuestionLink questionId={questionId} title={title} />
          {isAnswered(marks, questionId) && <span> Done</span>}
        </li>
      ))}
    </ul>
  );
}

/** The questions go by the names of their pages. */
function QuestionLink({ questionId, title }: { questionId: string; title: string }) {
  return (
    <a href={planQuestionHref(questionId)}>
      <span className="visually-hidden">The question about</span> {title}
    </a>
  );
}

function reasonToRepeat(marks: SelfMarks, questionId: string): string {
  const mark = markOf(marks, questionId);
  if (mark === undefined) return 'Not answered yet';
  return mark === 'again' ? 'You wanted to see it again' : '';
}

interface ReviewDayProps {
  number: number;
  questions: readonly PlanPage[];
  marks: SelfMarks;
  practice: readonly PlanPage[];
  isOpen: boolean;
}

function ReviewDay({ number, questions, marks, practice, isOpen }: ReviewDayProps) {
  return (
    <Day number={number} minutes={questions.length * minutesPerQuestion} isOpen={isOpen}>
      <p>
        Nothing new today. Answer these out loud, from the top. When you’ve covered the points of
        one, it goes to the end.
      </p>
      <ol className="plan-review">
        {questions.map(({ questionId = '', title }) => (
          <li key={questionId}>
            <QuestionLink questionId={questionId} title={title} />
            <span>{reasonToRepeat(marks, questionId)}</span>
          </li>
        ))}
      </ol>
      {practice.length > 0 && (
        <>
          <h3>Time left? Solve what’s still open, and talk while you work</h3>
          <ul className="plan-questions">
            {practice.map(({ id, title, href }) => (
              <li key={id}>
                <a href={href}>{title}</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </Day>
  );
}
