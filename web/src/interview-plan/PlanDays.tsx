import type { ReactNode } from 'react';
import type { SelfMarks } from '../interview-practice/selfMarks.ts';
import { planQuestionHref } from '../practice/practiceRoute.ts';
import { daysAsText, type PlanChoice } from './choice.ts';
import { isAnswered, type Finished } from './finished.ts';
import { currentDay, gapsFor, planFor, questionsToRepeat } from './plan.ts';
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
          pages={questionsToRepeat(plan, finished.marks, choice.minutesPerDay)}
          isOpen={current === studyDays.length}
        />
      )}
      {!hasReviewDay && current === studyDays.length && <p role="status">You’ve done all of it.</p>}
    </>
  );
}

function doneNote(day: StudyDay<PlanPage>, { isDone }: Finished): string {
  const count = day.filter(({ item }) => isDone(item)).length;
  return count === 0 ? '' : `${count} of ${day.length} done`;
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
  return (
    <>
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
  marks?: SelfMarks;
}

/** The questions go by the names of their pages. */
function QuestionList({ pages, marks }: QuestionListProps) {
  return (
    <ul className="plan-questions">
      {pages.map(({ questionId = '', title }) => (
        <li key={questionId}>
          <a href={planQuestionHref(questionId)}>
            <span className="visually-hidden">The question about</span> {title}
          </a>
          {marks && isAnswered(marks, questionId) && <span> Done</span>}
        </li>
      ))}
    </ul>
  );
}

interface ReviewDayProps {
  number: number;
  pages: readonly PlanPage[];
  isOpen: boolean;
}

function ReviewDay({ number, pages, isOpen }: ReviewDayProps) {
  return (
    <Day number={number} minutes={pages.length * minutesPerQuestion} isOpen={isOpen}>
      <p>
        Nothing new today.{' '}
        {pages.length > 0
          ? 'Answer the questions you marked to see again, and the ones you haven’t said out loud yet.'
          : 'You’ve answered every question in the plan and marked none to see again.'}
      </p>
      <QuestionList pages={pages} />
    </Day>
  );
}
