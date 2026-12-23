import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { LineChart, type Point } from '../LineChart.tsx';
import { CustomerStories } from './CustomerStories.tsx';
import { DatabaseTables } from './DatabaseTables.tsx';
import { ServerLogs } from './ServerLogs.tsx';
import type { Guess, Run } from './session.ts';
import type { Sample } from './simulate.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { seatsToSell, sellWithinMinutes } from './targets.ts';
import { weakSpotWording } from './wording.ts';
import type { WeakSpot } from './weakSpots.ts';
import { clockTime, count } from './words.ts';

type EvidenceKind = 'customers' | 'database' | 'logs';

/** Why an evening went the way it did. Mount it anew for every run. */
export function Results({ run, before }: { run: Run; before?: Run | undefined }) {
  const { weakSpots, samples, stories, logs, tables } = run.report;
  const [now, setNow] = useState(() => worstMoment(samples, weakSpots));
  const [evidence, setEvidence] = useState<EvidenceKind>('customers');
  const sample = samples[now];
  const end = samples.at(-1)?.at ?? 0;
  const line = (value: (sample: Sample) => number, from = samples): Point[] =>
    from.map((one) => ({ at: one.at, value: value(one) }));
  const chart = (title: string, value: (sample: Sample) => number, target?: Point) => (
    <LineChart
      title={title}
      points={line(value)}
      before={before && line(value, before.report.samples)}
      {...(target && { target })}
      now={sample?.at ?? 0}
      format={count}
      times={
        [clockTime(0), clockTime(end / 2), clockTime(end)].map((time) => time.slice(0, 5)) as [
          string,
          string,
          string,
        ]
      }
    />
  );

  return (
    <>
      <Findings weakSpots={weakSpots} guess={run.guess} />

      <section className="replay" aria-labelledby="replay-heading">
        <h3 id="replay-heading">The evening, minute by minute</h3>
        <label className="replay__time">
          <span>
            Showing <strong>{clockTime(sample?.at ?? 0)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={samples.length - 1}
            value={now}
            aria-label="Time"
            aria-valuetext={clockTime(sample?.at ?? 0)}
            onChange={(event) => setNow(Number(event.target.value))}
          />
        </label>
        <SystemDiagram design={run.design} sample={sample} />
        <div className="charts">
          {chart('Slow or failed requests in 10 seconds', ({ poorRequests }) => poorRequests)}
          {chart('Requests in 10 seconds', ({ requests }) => requests)}
          {chart('Seats sold', ({ seatsSold }) => seatsSold, {
            at: sellWithinMinutes * 60,
            value: seatsToSell,
          })}
        </div>
        <p className="charts__key">
          The cross marks {count(seatsToSell)} seats at{' '}
          {clockTime(sellWithinMinutes * 60).slice(0, 5)}.
          {before && ' The faint line is your last run.'}
        </p>
      </section>

      <Tabs
        label="Evidence"
        current={evidence}
        onChange={setEvidence}
        tabs={[
          {
            id: 'customers',
            name: 'Customers',
            content: <CustomerStories stories={stories} />,
          },
          { id: 'database', name: 'Database', content: <DatabaseTables tables={tables} /> },
          { id: 'logs', name: 'Logs', content: <ServerLogs logs={logs} /> },
        ]}
      />
    </>
  );
}

function Findings({ weakSpots, guess }: { weakSpots: readonly WeakSpot[]; guess: Guess | null }) {
  const [first] = weakSpots;
  return (
    <section className="findings" aria-labelledby="findings-heading">
      <h3 id="findings-heading">What broke, in order</h3>
      {guess && (
        <p>
          You thought: {guess === 'nothing' ? 'nothing breaks' : nameOf(guess)}.{' '}
          {guess === (first?.id ?? 'nothing') && 'You were right.'}
        </p>
      )}
      {weakSpots.length === 0 ? (
        <p>Nothing broke.</p>
      ) : (
        <ol>
          {weakSpots.map(({ id, at }) => {
            const { name, finding, lesson } = weakSpotWording[id];
            return (
              <li key={id}>
                <strong>{name}</strong>, at {clockTime(at)}. {finding}{' '}
                <a href={lessonHref(lesson.id)}>Read about {lesson.name}</a>.
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function nameOf(id: WeakSpot['id']): string {
  const { name } = weakSpotWording[id];
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/** The replay opens where things first went wrong, or else at the busiest moment. */
function worstMoment(samples: readonly Sample[], [first]: readonly WeakSpot[]): number {
  if (first)
    return Math.max(
      0,
      samples.findIndex(({ at }) => at >= first.at),
    );
  const busiest = Math.max(...samples.map(({ requests }) => requests));
  return Math.max(
    0,
    samples.findIndex(({ requests }) => requests === busiest),
  );
}
