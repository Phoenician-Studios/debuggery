import { useEffect, useRef } from 'react';
import { incidentHref } from '../bug-hunt/useHashRoute.ts';
import { CopyableText } from '../CopyableText.tsx';
import { findLesson } from '../lessons/catalog.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { DiffView } from './DiffView.tsx';
import { currentScore, type Investigation } from './investigation.ts';
import { clockTime, groupByDay } from './moments.ts';
import type { IncidentRecording, Prevention } from './recording.ts';
import { buildShareText, resultLine } from './shareText.ts';

const verdicts: Record<Prevention['worth'], string> = {
  best: 'Do this first',
  helps: 'Worth doing too',
  weak: 'Wouldn’t help much',
};
const bestFirst: Prevention['worth'][] = ['best', 'helps', 'weak'];

interface DebriefProps {
  incident: IncidentRecording;
  investigation: Investigation;
  /** What the player wrote down along the way. */
  notes: string;
}

/** What a team would write down afterwards: what happened, the fix, and what to change. */
export function Debrief({ incident, investigation, notes }: DebriefProps) {
  const { moves, preventionId } = investigation;
  const score = currentScore(investigation);
  const days = groupByDay(incident.timeline);
  const lessons = incident.lessons.flatMap((id) => findLesson(id) ?? []);
  const preventions = [...incident.preventions].sort(
    (a, b) => bestFirst.indexOf(a.worth) - bestFirst.indexOf(b.worth),
  );
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest('section')?.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <section className="solved debrief" aria-labelledby="debrief-heading">
      <h2 id="debrief-heading" ref={headingRef} tabIndex={-1}>
        Resolved, {score}/100
      </h2>

      {notes.trim() !== '' && (
        <>
          <h3>What you thought</h3>
          <p className="debrief__notes">{notes.trim()}</p>
        </>
      )}

      <h3>What went wrong</h3>
      <p>{incident.explanation}</p>

      <h3>How it happened</h3>
      {days.map(({ day, items }) => (
        <div key={day} className="timeline">
          {days.length > 1 && <h4>{day}</h4>}
          <ol>
            {items.map(({ at, text }) => (
              <li key={at}>
                <time dateTime={at}>{clockTime(at)}</time>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}

      <h3>The fix</h3>
      {incident.fixDiff.map((diff) => (
        <DiffView key={diff.path} diff={diff} />
      ))}

      <h3>Stopping it happening again</h3>
      <ul className="preventions">
        {preventions.map(({ id, summary, worth, tradeoff }) => (
          <li key={id} data-worth={worth}>
            <p className="preventions__verdict">
              {verdicts[worth]}
              {id === preventionId && <span> · Your pick</span>}
            </p>
            <p className="preventions__summary">{summary}</p>
            <p>{tradeoff}</p>
          </li>
        ))}
      </ul>

      <h3>Next time</h3>
      <p>{incident.bestPractice}</p>

      {lessons.length > 0 && (
        <>
          <h3>Read more</h3>
          <ul>
            {lessons.map(({ id, title }) => (
              <li key={id}>
                <a href={lessonHref(id)}>{title}</a>
              </li>
            ))}
          </ul>
        </>
      )}

      <CopyableText
        text={buildShareText({
          title: incident.title,
          url: new URL(incidentHref(incident.id), window.location.href).href,
          score,
          moves,
        })}
        preview={resultLine(moves, score)}
        label="Your result"
        copiedMessage="Copied. It doesn’t give away the answer."
      />
    </section>
  );
}
