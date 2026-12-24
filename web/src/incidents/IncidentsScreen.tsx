import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { incidentHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { incidents } from './catalog.ts';
import { SignalGlyph } from './SignalGlyph.tsx';
import '../practice/practice.css';
import './incident-list.css';

/** Every incident, each with the start of the message that reported it. */
export default function IncidentsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const bestScores = loadBestScores(store);
  const next = incidents.find(({ id }) => bestScores[id] === undefined);
  return (
    <div className="practice-list practice-list--wide">
      <h1 ref={headingRef} tabIndex={-1}>
        Incidents
      </h1>
      <p>
        Something is going wrong on a live site. Search its logs, database, deploys and code, find
        the cause and stop it from happening again. Looking around is free.
      </p>
      {next ? (
        <p className="practice-list__next">
          <a className="button" href={incidentHref(next.id)}>
            {next === incidents[0] ? 'Start with the easiest' : 'Take the next one'}&nbsp;→
          </a>
        </p>
      ) : (
        <p>You’ve resolved all of them.</p>
      )}
      <ul className="incident-list">
        {incidents.map(({ id, title, difficulty, minutes, alert }) => {
          const best = bestScores[id];
          return (
            <li key={id}>
              <a href={incidentHref(id)} aria-labelledby={`${id}-title ${id}-meta`}>
                <SignalGlyph difficulty={difficulty} isResolved={best !== undefined} />
                <span className="incident-list__title" id={`${id}-title`}>
                  {title}
                </span>
                <span className="incident-list__alert">
                  {alert.from}: “{alert.message}”
                </span>
                <span className="incident-list__meta" id={`${id}-meta`}>
                  <DifficultyLabel difficulty={difficulty} />
                  <span>About {minutes} min</span>
                  {best !== undefined && (
                    <span className="incident-list__done">Resolved, {best}/100</span>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
