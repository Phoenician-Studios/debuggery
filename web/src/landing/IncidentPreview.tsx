import { incidentHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { findIncident } from '../incidents/catalog.ts';
import { LogLineText } from '../incidents/LogLineText.tsx';
import { incidentId, orderId, orderLogs } from './orderLogs.ts';
import '../evidence/evidence.css';

/** One order from a real Incident, for a visitor who'd rather investigate than read about it. */
export function IncidentPreview() {
  const incident = findIncident(incidentId);
  if (!incident) return null;
  return (
    <section className="preview" aria-labelledby="incident-heading">
      <div className="preview__text">
        <h2 id="incident-heading">{incident.title}</h2>
        <p>
          Priya, a customer, pressed Pay once and was charged twice. These are all the log lines
          about that order. The rest of the logs, the database, the deploys and the code are there
          when you want them.
        </p>
        <p className="preview__facts">
          <DifficultyLabel difficulty={incident.difficulty} />
          <span>About {incident.minutes} minutes</span>
        </p>
        <a className="button" href={incidentHref(incident.id)}>
          Investigate it →
        </a>
      </div>
      <figure className="preview__panel">
        <figcaption>
          <span>Logs</span> <span>Order {orderId}</span>
        </figcaption>
        <ol>
          {orderLogs.map((line) => (
            <li key={`${line.at} ${line.message}`} className="log-line" data-level={line.level}>
              <LogLineText line={line} />
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}
