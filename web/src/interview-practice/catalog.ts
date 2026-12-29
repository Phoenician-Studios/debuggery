import questions from 'virtual:interview-questions';
import { findTrack } from '../lessons/tracks.ts';
import { questionId, type PracticeQuestion, type QuestionSubject } from './question.ts';

export { questions };

export function findQuestion(id: string): PracticeQuestion | undefined {
  return questions.find((question) => questionId(question) === id);
}

export function subjectName(subject: QuestionSubject): string {
  return subject === 'dsa' ? 'Data structures and algorithms' : findTrack(subject).name;
}

/** The order of the subjects on Learn. */
const learnOrder: readonly QuestionSubject[] = [
  'debugging',
  'javascript',
  'browser',
  'java',
  'python',
  'dsa',
  'react',
  'angular',
  'spring',
  'databases',
  'system-design',
  'software-architecture',
  'math',
  'ai-engineering',
];

/** The subjects that have questions. */
export const subjects: readonly QuestionSubject[] = learnOrder.filter((id) =>
  questions.some(({ subject }) => subject === id),
);
