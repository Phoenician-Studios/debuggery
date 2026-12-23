import { useId, useState } from 'react';
import { fieldsText, filterLogs } from './logLines.ts';
import { preciseTime } from './moments.ts';
import { PinButton } from './PinButton.tsx';
import { logPin, type PinBoard } from './pins.ts';
import type { LogLine } from './recording.ts';

export function LogsEvidence({ logs, pinBoard }: { logs: readonly LogLine[]; pinBoard: PinBoard }) {
  const [filter, setFilter] = useState('');
  const filterId = useId();
  const shown = filterLogs(logs, filter);

  return (
    <>
      <p className="evidence__about">
        What the server wrote down while it ran, oldest first. Lines with the same order number
        belong together.
      </p>
      <div className="log-filter">
        <label htmlFor={filterId}>Show lines with</label>
        <input
          id={filterId}
          type="search"
          value={filter}
          placeholder="An order number, or a word"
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
        <ol className="log-lines">
          {shown.map((line) => {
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
      )}
    </>
  );
}
