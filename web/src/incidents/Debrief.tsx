import { useEffect, useRef } from 'react';
import { incidentHref } from '../addresses/hrefs.ts';
import { CopyableText } from '../CopyableText.tsx';
import { DiffView } from '../code/DiffView.tsx';
import { LateLessonLinks } from '../lesson-links/LateLessonLinks.tsx';
import { PartHeading } from '../parts/PartHeading.tsx';
import { Prose } from '../parts/Prose.tsx';
import { loadBestScores } from '../best-scores/bestScores.ts';
import type { ClearableStore } from '../storage/store.ts';
import { nextInList } from '../next-step/nextInList.ts';
import { NextStep } from '../next-step/NextStep.tsx';
import { SaveInvitation } from '../next-step/SaveInvitation.tsx';
import { incidents } from '../catalog/incidents.ts';
import { LabLink } from './LabLink.tsx';
import { currentScore, type Investigation } from './investigation.ts';
import { clockTime, groupByDay } from './moments.ts';
import type { IncidentRecording, Prevention } from '../catalog/incidentRecording.ts';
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
  store: ClearableStore;
  /** Whether it was resolved just now, and not on an earlier visit. */
  isNew: boolean;
}

/** What a team would write down afterwards: what happened, the fix, and what to change. */
export function Debrief({ incident, investigation, notes, store, isNew }: DebriefProps) {
  const { moves, preventionId } = investigation;
  const score = currentScore(investigation);
  const days = groupByDay(incident.timeline);
  const preventions = [...incident.preventions].sort(
    (a, b) => bestFirst.indexOf(a.worth) - bestFirst.indexOf(b.worth),
  );
  const isShown = ({ id, worth }: Prevention) => worth === 'best' || id === preventionId;
  const shown = preventions.filter(isShown);
  const others = preventions.filter((prevention) => !isShown(prevention));
  const scores = loadBestScores(store);
  const next = nextInList(incidents, incident.id, (id) => scores[id] !== undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!isNew) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest('section')?.scrollIntoView({ block: 'start' });
  }, [isNew]);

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
        Root cause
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
        Key takeaway
      </PartHeading>
      <Prose>{incident.bestPractice}</Prose>
      <p className="debrief__topics">Topics: {incident.topics.join(', ')}.</p>

      <NextStep
        store={store}
        currentId={`incident:${incident.id}`}
        inList={next && { label: `Next incident: ${next.title}`, href: incidentHref(next.id) }}
        finished="You’ve resolved every incident."
      >
        <LateLessonLinks lessonIds={incident.lessons} />
        {incident.lab && <LabLink id={incident.lab} />}
        <SaveInvitation store={store} currentId={`incident:${incident.id}`} />
      </NextStep>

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
