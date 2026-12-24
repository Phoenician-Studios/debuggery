import { useRef, useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { LineChart, type Point } from '../LineChart.tsx';
import { CustomerStories } from './CustomerStories.tsx';
import { DatabaseTables } from './DatabaseTables.tsx';
import { ServerLogs } from './ServerLogs.tsx';
import type { EveningReport } from './report.ts';
import type { Guess, Run } from './session.ts';
import type { Sample } from './simulate.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { seatsToSell, sellWithinMinutes } from './targets.ts';
import { weakSpotWording } from './wording.ts';
import { useReplay } from './useReplay.ts';
import type { WeakSpot } from './weakSpots.ts';
import { clockTime, count } from './words.ts';

type EvidenceKind = 'customers' | 'database' | 'logs';

interface ResultsProps {
  run: Run;
  report: EveningReport;
  /** An earlier run to draw behind this one, once its evening is known. */
  compared?: { run: Run; report: EveningReport } | undefined;
}

/** Why an evening went the way it did. Mount it anew for every run. */
export function Results({ run, report, compared }: ResultsProps) {
  const { weakSpots, samples, stories, logs, tables } = report;
  const [start] = useState(() => worstMoment(samples, weakSpots));
  const { now, isPlaying, show, toggle } = useReplay(samples.length, start);
  const timeRef = useRef<HTMLInputElement>(null);
  const [evidence, setEvidence] = useState<EvidenceKind>('customers');
  const sample = samples[now];
  const end = samples.at(-1)?.at ?? 0;
  const line = (value: (sample: Sample) => number, from = samples): Point[] =>
    from.map((one) => ({ at: one.at, value: value(one) }));
  const chart = (title: string, value: (sample: Sample) => number, target?: Point) => (
    <LineChart
      title={title}
      points={line(value)}
      before={compared && line(value, compared.report.samples)}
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

  /** Moving to the slider also brings the diagram into view. */
  function showMoment(at: number) {
    show(sampleAt(samples, at));
    timeRef.current?.focus();
  }

  return (
    <>
      <section className="replay" aria-labelledby="replay-heading">
        <h3 id="replay-heading">The evening, minute by minute</h3>
        <div className="replay__time">
          <button type="button" className="button button--quiet" onClick={toggle}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <strong>{clockTime(sample?.at ?? 0)}</strong>
          <input
            ref={timeRef}
            type="range"
            min={0}
            max={samples.length - 1}
            value={now}
            aria-label="Time"
            aria-valuetext={clockTime(sample?.at ?? 0)}
            onChange={(event) => show(Number(event.target.value))}
          />
        </div>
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
          {compared && ` The faint line is run ${compared.run.number}.`}
        </p>
      </section>

      <Findings weakSpots={weakSpots} guess={run.guess} onShow={showMoment} />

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

interface FindingsProps {
  weakSpots: readonly WeakSpot[];
  guess: Guess | null;
  onShow: (at: number) => void;
}

function Findings({ weakSpots, guess, onShow }: FindingsProps) {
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
                <strong>{name}</strong>, at{' '}
                <button type="button" className="text-button" onClick={() => onShow(at)}>
                  {clockTime(at)}
                </button>
                . {finding} <a href={lessonHref(lesson.id)}>Read about {lesson.name}</a>.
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
  if (first) return sampleAt(samples, first.at);
  const busiest = Math.max(...samples.map(({ requests }) => requests));
  return Math.max(
    0,
    samples.findIndex(({ requests }) => requests === busiest),
  );
}

function sampleAt(samples: readonly Sample[], seconds: number): number {
  return Math.max(
    0,
    samples.findIndex(({ at }) => at >= seconds),
  );
}
