import { fieldsText } from './logLines.ts';
import { preciseTime } from './moments.ts';
import type { LogLine } from './recording.ts';

/** What a log line says. It goes inside an element with the class `log-line`. */
export function LogLineText({ line }: { line: LogLine }) {
  return (
    <>
      <span className="log-line__when">
        {preciseTime(line.at)} <span className="log-line__level">{line.level.toUpperCase()}</span>
      </span>{' '}
      <span className="log-line__text">
        {line.message} <span className="log-line__fields">{fieldsText(line)}</span>
      </span>
    </>
  );
}
