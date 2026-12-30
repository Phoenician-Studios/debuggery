import { Prose } from '../practice/Prose.tsx';
import type { LastQuestion } from './lastQuestion.ts';

/** What an interviewer asks once the code works, with the answer folded away. */
export function LastQuestionText({ question }: { question: LastQuestion }) {
  return (
    <>
      <h3>{question.title}</h3>
      <Prose markdown={question.text} />
    </>
  );
}
