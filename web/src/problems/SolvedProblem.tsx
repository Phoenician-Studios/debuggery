import { lessonsIn } from '../lessons/catalog.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import { complexityTitle, splitApproach } from './complexity.ts';
import { lessonsBehind } from './ideas.ts';
import { LessonNames } from './LessonNames.tsx';
import type { Problem } from './problem.ts';

/** What to take away from a solved Problem, and what an interviewer asks once the code works. */
export function SolvedProblem({ problem }: { problem: Problem }) {
  const lessons = lessonsBehind(problem, lessonsIn('javascript'));
  const { complexity } = splitApproach(problem.approach);
  return (
    <section className="problem__solved" aria-labelledby="solved-heading">
      <PartHeading kind="answer" id="solved-heading">
        Solved
      </PartHeading>
      {problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      {lessons.length > 0 && (
        <p>
          Read about it: <LessonNames lessons={lessons} />.
        </p>
      )}
      {complexity && (
        <>
          <h3>{complexityTitle}</h3>
          <Prose markdown={complexity} />
        </>
      )}
    </section>
  );
}
