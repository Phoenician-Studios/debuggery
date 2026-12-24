import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { marksFor } from '../chartMarks.ts';
import { LineChart, type Point } from '../LineChart.tsx';
import type { EveningReport } from './report.ts';
import type { Sample } from './simulate.ts';
import { seatsToSell, sellWithinMinutes } from './targets.ts';
import { clockTime, count, seconds } from './words.ts';

interface Measurement {
  id: 'requests' | 'response-time' | 'waiting' | 'seats-sold';
  name: string;
  title: string;
  value: (sample: Sample) => number;
  /** The share of it that went wrong. */
  part?: { name: string; value: (sample: Sample) => number };
  goal?: Point;
  format: (value: number) => string;
}

const measurements: readonly Measurement[] = [
  {
    id: 'requests',
    name: 'Requests',
    title: 'Requests in 10 seconds',
    value: ({ requests }) => requests,
    part: { name: 'slow or failed', value: ({ poorRequests }) => poorRequests },
    format: count,
  },
  {
    id: 'response-time',
    name: 'Response time',
    title: '95 of 100 answers within',
    value: ({ answeredWithin }) => answeredWithin,
    format: seconds,
  },
  {
    id: 'waiting',
    name: 'Waiting',
    title: 'Requests waiting for a server, the database or a lock',
    value: ({ waitingForServers, waitingForDatabase, waitingToClaim }) =>
      waitingForServers + waitingForDatabase + waitingToClaim,
    format: count,
  },
  {
    id: 'seats-sold',
    name: 'Seats sold',
    title: 'Seats sold',
    value: ({ seatsSold }) => seatsSold,
    goal: { at: sellWithinMinutes * 60, value: seatsToSell },
    format: count,
  },
];

interface ReplayChartsProps {
  report: EveningReport;
  /** An earlier run to draw behind this one, once its evening is known. */
  compared: { number: number; report: EveningReport } | undefined;
  /** The moment the replay is at, in seconds after the doors open. */
  now: number;
}

/** The whole evening, one measurement at a time. */
export function ReplayCharts({ report, compared, now }: ReplayChartsProps) {
  const [current, setCurrent] = useState<Measurement['id']>('requests');
  const { samples, weakSpots } = report;
  const end = samples.at(-1)?.at ?? 0;
  const marks = marksFor(
    weakSpots.map(({ at }) => at),
    end,
  );

  const toReach = measurements.find(({ id }) => id === current)?.goal;
  const key = [
    toReach && `The cross marks ${count(toReach.value)} seats at ${shortTime(toReach.at)}.`,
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
              times={[shortTime(0), shortTime(end / 2), shortTime(end)]}
            />
          ),
        }))}
      />
      {key.length > 0 && <p className="charts__key">{key.join(' ')}</p>}
    </>
  );
}

function lineOf(samples: readonly Sample[], value: (sample: Sample) => number): Point[] {
  return samples.map((sample) => ({ at: sample.at, value: value(sample) }));
}

function shortTime(at: number): string {
  return clockTime(at).slice(0, 5);
}
