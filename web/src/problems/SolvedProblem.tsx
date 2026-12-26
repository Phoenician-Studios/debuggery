import { PartHeading } from '../parts/PartHeading.tsx';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import { splitApproach } from './lastQuestion.ts';
import type { Problem } from './problem.ts';

/** What to take away from a solved Problem, and what an interviewer asks once the code works. */
export function SolvedProblem({ problem }: { problem: Problem }) {
  const { question } = splitApproach(problem.approach);
  return (
    <section className="problem__solved" aria-labelledby="solved-heading">
      <PartHeading kind="answer" id="solved-heading">
        Solved
      </PartHeading>
      {problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      {question && (
        <>
          <h3>{question.title}</h3>
          <Prose markdown={question.text} />
        </>
      )}
    </section>
  );
}
