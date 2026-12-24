import { useEffect, useRef } from 'react';
import { incidentHref } from '../bug-hunt/useHashRoute.ts';
import { CopyableText } from '../CopyableText.tsx';
import { findLesson } from '../lessons/catalog.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { Prose } from '../parts/Prose.tsx';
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
  const isShown = ({ id, worth }: Prevention) => worth === 'best' || id === preventionId;
  const shown = preventions.filter(isShown);
  const others = preventions.filter((prevention) => !isShown(prevention));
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
          <PartHeading kind="task" level={3}>
            What you thought
          </PartHeading>
          <p className="debrief__notes">{notes.trim()}</p>
        </>
      )}

      <PartHeading kind="report" level={3}>
        Impact
      </PartHeading>
      <Prose>{incident.impact}</Prose>

      <PartHeading kind="report" level={3}>
        Cause
      </PartHeading>
      <Prose>{incident.explanation}</Prose>

      <PartHeading kind="evidence" level={3}>
        Timeline
      </PartHeading>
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

      <PartHeading kind="answer" level={3}>
        Fix
      </PartHeading>
      {incident.fixDiff.map((diff) => (
        <DiffView key={diff.path} diff={diff} />
      ))}

      <PartHeading kind="answer" level={3}>
        Prevention
      </PartHeading>
      <PreventionList preventions={shown} pickedId={preventionId} />
      {others.length > 0 && (
        <details>
          <summary>The other options</summary>
          <PreventionList preventions={others} pickedId={preventionId} />
        </details>
      )}

      <PartHeading kind="clue" level={3}>
        What to remember
      </PartHeading>
      <Prose>{incident.bestPractice}</Prose>
      <p className="debrief__topics">What this one was about: {incident.topics.join(', ')}.</p>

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

interface PreventionListProps {
  preventions: readonly Prevention[];
  pickedId: string | null;
}

function PreventionList({ preventions, pickedId }: PreventionListProps) {
  return (
    <ul className="preventions">
      {preventions.map(({ id, summary, worth, tradeoff }) => (
        <li key={id} data-worth={worth}>
          <p className="preventions__verdict">
            {verdicts[worth]}
            {id === pickedId && <span> · Your pick</span>}
          </p>
          <p className="preventions__summary">{summary}</p>
          <p>{tradeoff}</p>
        </li>
      ))}
    </ul>
  );
}
