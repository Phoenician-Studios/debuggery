import { useId, useState } from 'react';
import { fieldsText, filterLogs } from './logLines.ts';
import { groupByDay, preciseTime } from './moments.ts';
import { PinButton } from './PinButton.tsx';
import { logPin, type PinBoard } from './pins.ts';
import type { EvidenceGuide, LogLine } from './recording.ts';

interface LogsEvidenceProps {
  guide: EvidenceGuide;
  logs: readonly LogLine[];
  pinBoard: PinBoard;
}

export function LogsEvidence({ guide, logs, pinBoard }: LogsEvidenceProps) {
  const [filter, setFilter] = useState('');
  const filterId = useId();
  const shown = filterLogs(logs, filter);
  const coversDays = groupByDay(logs).length > 1;

  return (
    <>
      <p className="evidence__about">{guide.logs}</p>
      <div className="log-filter">
        <label htmlFor={filterId}>Show lines with</label>
        <input
          id={filterId}
          type="search"
          value={filter}
          placeholder={guide.filterExample}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setFilter(event.target.value)}
        />
        <span role="status">
          {shown.length} of {logs.length} lines
        </span>
      </div>
      {shown.length === 0 ? (
        <p>No lines contain all of that. Try fewer words.</p>
      ) : (
        <div className="log-lines">
          {groupByDay(shown).map(({ day, items }) => (
            <section key={day}>
              {coversDays && <h3>{day}</h3>}
              <ol>
                {items.map((line) => {
                  const pin = logPin(line);
                  return (
                    <li
                      key={pin.id}
                      className="log-line"
                      data-level={line.level}
                      data-pinned={pinBoard.isPinned(pin.id)}
                    >
                      <span className="log-line__when">
                        {preciseTime(line.at)}{' '}
                        <span className="log-line__level">{line.level.toUpperCase()}</span>
                      </span>{' '}
                      <span className="log-line__text">
                        {line.message} <span className="log-line__fields">{fieldsText(line)}</span>
                      </span>
                      <PinButton
                        isPinned={pinBoard.isPinned(pin.id)}
                        what={pin.text}
                        onClick={() => pinBoard.toggle(pin)}
                      />
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
