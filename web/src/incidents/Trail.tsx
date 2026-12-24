import { groupByDay, preciseTime } from './moments.ts';
import type { TrailEntry } from './names.ts';

interface TrailProps {
  name: string;
  entries: readonly TrailEntry[];
}

/** Where the followed name turns up, in time order. What it means is for the player to say. */
export function Trail({ name, entries }: TrailProps) {
  const days = groupByDay(entries);
  return (
    <div className="trail">
      <h2 id="trail-heading">{name}, in time order</h2>
      <p>
        If something happened to {name} without the name being written down, it isn’t here. Neither
        are rows without a time.
      </p>
      {/* Focusable, so a keyboard can scroll it. */}
      <div className="trail__scroll" role="region" aria-labelledby="trail-heading" tabIndex={0}>
        {days.map(({ day, items }) => (
          <section key={day}>
            {days.length > 1 && <h3>{day}</h3>}
            <ol>
              {items.map(({ at, source, text }) => (
                <li key={`${at} ${source} ${text}`}>
                  <time dateTime={at}>{preciseTime(at)}</time>
                  <span className="trail__source">{source}</span>
                  <span className="trail__text">{text}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
