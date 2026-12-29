import type { LogLine } from '../catalog/incidentRecording.ts';
import { fieldsText } from '../evidence/logLines.ts';
import type { Following } from './following.ts';
import { preciseTime } from './moments.ts';
import { NamedText } from './NamedText.tsx';

interface LogLineTextProps {
  line: LogLine;
  /** Makes the names in the line clickable. */
  following?: Following;
}

/** What a log line says. It goes inside an element with the class `log-line`. */
export function LogLineText({ line, following }: LogLineTextProps) {
  const fields = fieldsText(line);
  return (
    <>
      <span className="log-line__when">
        {preciseTime(line.at)} <span className="log-line__level">{line.level.toUpperCase()}</span>
      </span>{' '}
      <span className="log-line__text">
        {line.message}{' '}
        <span className="log-line__fields">
          {following ? <NamedText text={fields} following={following} /> : fields}
        </span>
      </span>
    </>
  );
}
