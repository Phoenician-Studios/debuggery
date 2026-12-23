export interface Point {
  /** Seconds after the doors open. */
  at: number;
  value: number;
}

interface LineChartProps {
  title: string;
  points: readonly Point[];
  /** The last run, drawn faintly behind this one. */
  before?: readonly Point[] | undefined;
  /** A level to reach by a moment, drawn as a small cross. */
  target?: Point;
  /** The moment the diagram shows. */
  now: number;
  format: (value: number) => string;
  /** Names for the start, the middle and the end. */
  times: readonly [string, string, string];
}

const width = 300;
const height = 90;

/** One thing over the evening. What it shows is also in words, so it's more than a picture. */
export function LineChart(props: LineChartProps) {
  const { title, points, before = [], target, now, format, times } = props;
  const end = points.at(-1)?.at ?? 1;
  const highest = Math.max(1, target?.value ?? 0, ...[...points, ...before].map((p) => p.value));
  const x = (at: number) => (at / end) * width;
  const y = (value: number) => height - (value / highest) * (height - 4);
  const path = (line: readonly Point[]) =>
    line.map((p, i) => `${i ? 'L' : 'M'}${x(p.at).toFixed(1)} ${y(p.value).toFixed(1)}`).join('');
  const current = points.find(({ at }) => at >= now) ?? points.at(-1);
  const peak = Math.max(0, ...points.map(({ value }) => value));
  const peakBefore = Math.max(0, ...before.map(({ value }) => value));

  return (
    <figure className="line-chart">
      <figcaption>
        {title} <strong>{format(current?.value ?? 0)}</strong>
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${title} over the evening. The highest was ${format(peak)}${
          before.length ? `, and ${format(peakBefore)} the run before` : ''
        }.`}
      >
        <line className="line-chart__floor" x1="0" x2={width} y1={height} y2={height} />
        {before.length > 0 && <path className="line-chart__before" d={path(before)} />}
        <path className="line-chart__line" d={path(points)} />
        {target && (
          <path
            className="line-chart__target"
            d={`M${x(target.at) - 6} ${y(target.value)}h12M${x(target.at)} ${y(target.value) - 6}v12`}
          />
        )}
        <line className="line-chart__now" x1={x(now)} x2={x(now)} y1="0" y2={height} />
      </svg>
      <p className="line-chart__axis" aria-hidden="true">
        {times.map((time) => (
          <span key={time}>{time}</span>
        ))}
      </p>
    </figure>
  );
}
