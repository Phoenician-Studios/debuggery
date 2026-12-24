import questions from 'virtual:interview-questions';
import { findTrack, trackIds } from '../lessons/tracks.ts';
import { questionId, type PracticeQuestion, type QuestionSubject } from './question.ts';

export { questions };

export function findQuestion(id: string): PracticeQuestion | undefined {
  return questions.find((question) => questionId(question) === id);
}

export function subjectName(subject: QuestionSubject): string {
  return subject === 'dsa' ? 'Data structures and algorithms' : findTrack(subject).name;
}

/** The subjects that have questions, in the order of the tracks. */
export const subjects: readonly QuestionSubject[] = ([...trackIds, 'dsa'] as const).filter((id) =>
  questions.some(({ subject }) => subject === id),
);
