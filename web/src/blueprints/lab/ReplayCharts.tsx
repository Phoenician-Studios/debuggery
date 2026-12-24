import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { marksFor } from './chartMarks.ts';
import type { Measurement } from './lab.ts';
import { LineChart, type Point } from './LineChart.tsx';
import type { Report, Sample } from './report.ts';

interface ReplayChartsProps<S extends Sample> {
  measurements: readonly Measurement<S>[];
  /** What to call the time it covers, such as "evening". */
  period: string;
  clockTime: (seconds: number) => string;
  report: Report<S>;
  /** An earlier run to draw behind this one, once it has been played. */
  compared: { number: number; report: Report<S> } | undefined;
  /** The moment the replay is at, in seconds after the start. */
  now: number;
}

/** A whole rush, one measurement at a time. */
export function ReplayCharts<S extends Sample>(props: ReplayChartsProps<S>) {
  const { measurements, period, clockTime, report, compared, now } = props;
  const [current, setCurrent] = useState(measurements[0]?.id ?? '');
  const { samples, weakSpots } = report;
  const end = samples.at(-1)?.at ?? 0;
  const marks = marksFor(
    weakSpots.map(({ at }) => at),
    end,
  );

  const shortTime = (at: number) => clockTime(at).slice(0, 5);
  const toReach = measurements.find(({ id }) => id === current)?.goal;
  const key = [
    toReach && `The cross marks ${toReach.about} at ${shortTime(toReach.at)}.`,
    compared && `The faint line is run ${compared.number}.`,
    marks.length > 0 && 'The numbers along the top match the list of what broke.',
  ].filter(Boolean);

  return (
    <>
      <Tabs
        label="Charts"
        current={current}
        onChange={setCurrent}
        tabs={measurements.map(({ id, name, title, value, part, goal, format }) => ({
          id,
          name,
          content: (
            <LineChart
              title={title}
              period={period}
              points={lineOf(samples, value)}
              part={part && { name: part.name, points: lineOf(samples, part.value) }}
              compared={
                compared && {
                  name: `run ${compared.number}`,
                  points: lineOf(compared.report.samples, value),
                }
              }
              goal={goal}
              marks={marks}
              now={now}
              format={format}
              clockTime={clockTime}
              times={[shortTime(0), shortTime(end / 2), shortTime(end)]}
            />
          ),
        }))}
      />
      {key.length > 0 && <p className="charts__key">{key.join(' ')}</p>}
    </>
  );
}

function lineOf<S extends Sample>(samples: readonly S[], value: (sample: S) => number): Point[] {
  return samples.map((sample) => ({ at: sample.at, value: value(sample) }));
}
