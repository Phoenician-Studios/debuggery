import type { Mark } from './chartMarks.ts';

export interface Point {
  /** Seconds after the start. */
  at: number;
  value: number;
}

/** A line, and what to call it in words. */
interface NamedLine {
  name: string;
  points: readonly Point[];
}

interface LineChartProps {
  title: string;
  /** What to call the time it covers, such as "evening". */
  period: string;
  points: readonly Point[];
  /** The share of the line that went wrong, such as the requests that failed. */
  part?: NamedLine | undefined;
  /** The same thing in another run, drawn faintly behind this one. */
  compared?: NamedLine | undefined;
  /** A level to reach by a moment, drawn as a small cross. */
  goal?: Point | undefined;
  /** Moments worth finding, numbered along the top. */
  marks?: readonly Mark[];
  /** The moment the diagram shows. */
  now: number;
  format: (value: number) => string;
  clockTime: (seconds: number) => string;
  /** Names for the start, the middle and the end. */
  times: readonly [string, string, string];
}

const width = 300;
const height = 90;

/** One thing over a whole rush. What it shows is also in words, so it's more than a picture. */
export function LineChart(props: LineChartProps) {
  const { title, period, points, part, compared, goal, marks = [], now, format } = props;
  const { clockTime, times } = props;
  const end = points.at(-1)?.at ?? 1;
  const highest = Math.max(1, goal?.value ?? 0, peakOf(points), peakOf(compared?.points));
  const x = (at: number) => (at / end) * width;
  const y = (value: number) => height - (value / highest) * (height - 4);
  const path = (line: readonly Point[]) =>
    line.map((p, i) => `${i ? 'L' : 'M'}${x(p.at).toFixed(1)} ${y(p.value).toFixed(1)}`).join('');
  const valueNow = (line: readonly Point[]) =>
    format((line.find(({ at }) => at >= now) ?? line.at(-1))?.value ?? 0);
  const peak = points.find(({ value }) => value > 0 && value === peakOf(points));
  const peaks = [
    `The highest was ${format(peakOf(points))}${peak ? ` at ${clockTime(peak.at)}` : ''}`,
    part && `with up to ${format(peakOf(part.points))} ${part.name}`,
    compared && `and in ${compared.name} it was ${format(peakOf(compared.points))}`,
  ].filter((words) => words !== undefined);

  return (
    <figure className="line-chart">
      <figcaption>
        {title} <strong>{valueNow(points)}</strong>
        {part && (
          <span className="line-chart__part-now">
            {valueNow(part.points)} {part.name}
          </span>
        )}
      </figcaption>
      <div className="line-chart__plot">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${title} over the ${period}. ${peaks.join(', ')}.`}
        >
          <line className="line-chart__floor" x1="0" x2={width} y1={height} y2={height} />
          {marks.map(({ at }) => (
            <line key={at} className="line-chart__mark" x1={x(at)} x2={x(at)} y1="0" y2={height} />
          ))}
          {compared && <path className="line-chart__compared" d={path(compared.points)} />}
          <path className="line-chart__line" d={path(points)} />
          {part && <path className="line-chart__part" d={path(part.points)} />}
          {goal && (
            <path
              className="line-chart__goal"
              d={`M${x(goal.at) - 6} ${y(goal.value)}h12M${x(goal.at)} ${y(goal.value) - 6}v12`}
            />
          )}
          <line className="line-chart__now" x1={x(now)} x2={x(now)} y1="0" y2={height} />
        </svg>
        {marks.map(({ at, label }) => (
          <span
            key={at}
            className="line-chart__mark-label"
            style={{ left: `${(at / end) * 100}%` }}
            aria-hidden="true"
          >
            {label}
          </span>
        ))}
      </div>
      <p className="line-chart__axis" aria-hidden="true">
        {times.map((time) => (
          <span key={time}>{time}</span>
        ))}
      </p>
    </figure>
  );
}

function peakOf(points: readonly Point[] = []): number {
  return Math.max(0, ...points.map(({ value }) => value));
}
