import { useId, useState } from 'react';
import type { LogLine } from '../../catalog/incidentRecording.ts';
import { fieldsText, filterLogs } from '../../incidents/logLines.ts';

interface ServerLogsProps {
  /** Which lines these are. */
  about: string;
  /** Something to look for. */
  example: string;
  logs: readonly LogLine[];
}

export function ServerLogs({ about, example, logs }: ServerLogsProps) {
  const [filter, setFilter] = useState('');
  const filterId = useId();
  const shown = filterLogs(logs, filter);
  return (
    <>
      <p className="evidence__about">{about}</p>
      <div className="log-filter">
        <label htmlFor={filterId}>Show lines with</label>
        <input
          id={filterId}
          type="search"
          value={filter}
          placeholder={`${example}, or a word`}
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
        // Focusable, so a keyboard can scroll it.
        <div className="log-lines" role="region" tabIndex={0} aria-label="Log lines">
          <ol>
            {shown.map((line, index) => (
              <li key={index} className="log-line" data-level={line.level}>
                <span className="log-line__when">
                  {line.at} <span className="log-line__level">{line.level.toUpperCase()}</span>
                </span>{' '}
                <span className="log-line__text">
                  {line.message} <span className="log-line__fields">{fieldsText(line)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}
