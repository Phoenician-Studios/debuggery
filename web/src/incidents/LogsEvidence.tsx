import { useId, useState } from 'react';
import type { Following } from './following.ts';
import { fieldsText, filterLogs, isTrouble } from './logLines.ts';
import { groupByDay, preciseTime } from './moments.ts';
import { NamedText } from './NamedText.tsx';
import { logMentions } from './names.ts';
import { PinButton } from './PinButton.tsx';
import { logPin, type PinBoard } from './pins.ts';
import type { EvidenceGuide, LogLine } from './recording.ts';

interface LogsEvidenceProps {
  guide: EvidenceGuide;
  logs: readonly LogLine[];
  pinBoard: PinBoard;
  following: Following;
}

export function LogsEvidence({ guide, logs, pinBoard, following }: LogsEvidenceProps) {
  const [text, setText] = useState('');
  const [onlyTrouble, setOnlyTrouble] = useState(false);
  const filterId = useId();
  const shown = filterLogs(onlyTrouble ? logs.filter(isTrouble) : logs, text);
  const coversDays = groupByDay(logs).length > 1;

  return (
    <>
      <p className="evidence__about">{guide.logs}</p>
      <div className="log-filter">
        <label htmlFor={filterId}>Show lines with</label>
        <input
          id={filterId}
          type="search"
          value={text}
          placeholder={guide.filterExample}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setText(event.target.value)}
        />
        {logs.some(isTrouble) && (
          <label className="log-filter__trouble">
            <input
              type="checkbox"
              checked={onlyTrouble}
              onChange={(event) => setOnlyTrouble(event.target.checked)}
            />
            Only warnings and errors
          </label>
        )}
        <span role="status">
          {shown.length} of {logs.length} lines
        </span>
      </div>
      {shown.length === 0 ? (
        <p>No lines match all of that. Try fewer words.</p>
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
                      data-followed={
                        following.current !== null && logMentions(line, following.current)
                      }
                    >
                      <span className="log-line__when">
                        {preciseTime(line.at)}{' '}
                        <span className="log-line__level">{line.level.toUpperCase()}</span>
                      </span>{' '}
                      <span className="log-line__text">
                        {line.message}{' '}
                        <span className="log-line__fields">
                          <NamedText text={fieldsText(line)} following={following} />
                        </span>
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
