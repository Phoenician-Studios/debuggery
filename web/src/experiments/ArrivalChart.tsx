import { describeBusiest, type Arrivals } from './describeArrivals.ts';

interface ArrivalChartProps {
  /** How much time the whole chart covers. */
  seconds: number;
  bars: readonly Arrivals[];
  /** How long the busiest moment is, such as "a second". */
  moment: string;
}

const width = 300;
const height = 90;
const gap = 0.4;

/** When the calls arrive, and how many of them the service turned away. */
export function ArrivalChart({ seconds, bars, moment }: ArrivalChartProps) {
  const most = Math.max(1, ...bars.map(({ answered, turnedAway }) => answered + turnedAway));
  const barWidth = width / bars.length;
  const tall = (calls: number) => (calls / most) * height;
  const busiestMoment = `${most.toLocaleString('en-US')} in ${moment}`;

  return (
    <figure className="arrivals">
      <figcaption>
        Calls at the busiest moment <strong>{busiestMoment}</strong>
        <span aria-hidden="true">
          <span className="arrivals__key arrivals__key--answered">answered</span>
          <span className="arrivals__key arrivals__key--turned-away">turned away</span>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Calls in ${moment}, over ${seconds} seconds. ${describeBusiest(bars, seconds)}`.trim()}
      >
        {bars.map(({ answered, turnedAway }, bar) => {
          const x = bar * barWidth;
          const answeredTop = height - tall(answered);
          return (
            <g key={bar}>
              <rect
                className="arrivals__answered"
                x={x}
                y={answeredTop}
                width={barWidth - gap}
                height={tall(answered)}
              />
              <rect
                className="arrivals__turned-away"
                x={x}
                y={answeredTop - tall(turnedAway)}
                width={barWidth - gap}
                height={tall(turnedAway)}
              />
            </g>
          );
        })}
        <line x1="0" x2={width} y1={height} y2={height} />
      </svg>
      <p className="arrivals__axis" aria-hidden="true">
        <span>0 s</span>
        <span>{seconds / 2} s</span>
        <span>{seconds} s</span>
      </p>
    </figure>
  );
}
