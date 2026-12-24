import { Fragment } from 'react';
import { lessonsIn } from '../lessons/catalog.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { designSteps, designStepsLessonId } from './designSteps.ts';
import './designSteps.css';

/** The five steps at a glance, for somebody who comes back to look them up. */
export function DesignSteps() {
  return (
    <section className="design-steps" aria-labelledby="design-steps">
      <h2 id="design-steps">Five steps for any design</h2>
      <ol>
        {designSteps.map(({ name, action, result }, index) => (
          <li key={name}>
            <strong>
              {name}: {action}.
            </strong>{' '}
            {result}
            <StepLessons step={index + 1} />
          </li>
        ))}
      </ol>
      <p>
        <a href={lessonHref(designStepsLessonId)}>See one design go through all five</a>
      </p>
    </section>
  );
}

/** The Lessons that help with one step, on a line of their own. */
function StepLessons({ step }: { step: number }) {
  const lessons = lessonsIn('system-design').filter(({ designStep }) => designStep === step);
  return (
    <span className="design-steps__lessons">
      Lessons:{' '}
      {lessons.map(({ id, title }, index) => (
        <Fragment key={id}>
          {index > 0 && ', '}
          <a href={lessonHref(id)}>{title}</a>
        </Fragment>
      ))}
    </span>
  );
}
