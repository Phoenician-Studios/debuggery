import { lessonHref } from '../practice/practiceRoute.ts';
import { designSteps, designStepsLessonId } from './designSteps.ts';
import './designSteps.css';

/** The five steps at a glance, for somebody who comes back to look them up. */
export function DesignSteps() {
  return (
    <section className="design-steps" aria-labelledby="design-steps">
      <h2 id="design-steps">Five steps for any design</h2>
      <ol>
        {designSteps.map(({ name, action, result }) => (
          <li key={name}>
            <strong>
              {name}: {action}.
            </strong>{' '}
            {result}
          </li>
        ))}
      </ol>
      <p>
        <a href={lessonHref(designStepsLessonId)}>See one design go through all five</a>
      </p>
    </section>
  );
}
