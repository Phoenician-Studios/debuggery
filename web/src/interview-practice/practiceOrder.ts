import type { SelfMarks } from '../explain-it/selfMarks.ts';
import {
  questionId,
  type PracticeQuestion,
  type QuestionSubject,
} from '../catalog/practiceQuestion.ts';

/** The questions about the chosen subjects. Choosing none means all of them. */
export function questionsAbout(
  questions: readonly PracticeQuestion[],
  chosen: readonly QuestionSubject[],
): readonly PracticeQuestion[] {
  if (chosen.length === 0) return questions;
  return questions.filter(({ subject }) => chosen.includes(subject));
}

/**
 * The ones to go over again, then the ones never answered, then the ones that went well. What was
 * answered longest ago comes first, and new questions change subject each time, as they do in an
 * interview.
 */
export function inPracticeOrder(
  questions: readonly PracticeQuestion[],
  { again, had }: SelfMarks,
): PracticeQuestion[] {
  const marked = (ids: readonly string[]) =>
    ids.flatMap((id) => questions.filter((question) => questionId(question) === id));
  const isNew = (question: PracticeQuestion) => {
    const id = questionId(question);
    return !again.includes(id) && !had.includes(id);
  };
  return [...marked(again), ...bySubjectInTurn(questions.filter(isNew)), ...marked(had)];
}

/** One question from each subject, then a second one from each, and so on. */
function bySubjectInTurn(questions: readonly PracticeQuestion[]): PracticeQuestion[] {
  const place = (question: PracticeQuestion) =>
    questions.filter(({ subject }) => subject === question.subject).indexOf(question);
  return questions.toSorted((a, b) => place(a) - place(b));
}

/** What to ask next, or undefined when everything has been asked. */
export function nextQuestion(
  questions: readonly PracticeQuestion[],
  marks: SelfMarks,
  askedIds: readonly string[],
): PracticeQuestion | undefined {
  return inPracticeOrder(questions, marks).find(
    (question) => !askedIds.includes(questionId(question)),
  );
}
