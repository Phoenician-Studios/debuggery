import { useMemo, useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { ArrivalChart } from '../ArrivalChart.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import {
  barsFor,
  limits,
  longestSeconds,
  playWaits,
  summarize,
  type Summary,
  type Wait,
  type WaitSettings,
} from './retryWaits.ts';

const waits: readonly { id: Wait; name: string }[] = [
  { id: 'same', name: 'Fixed delay: 1 second every time' },
  { id: 'growing', name: 'Exponential backoff: 1 second, then 2, then 4, and 8 from there on' },
  { id: 'jitter', name: 'Exponential backoff with full jitter: a random time up to that wait' },
];

/** What a crowd does when it comes back, with different waits between the tries. */
export function RetryWaits() {
  const [settings, setSettings] = useState<WaitSettings>({
    clients: 1000,
    answersPerTick: 100,
    wait: 'same',
  });
  const { clients, answersPerTick, wait } = settings;
  const change = (changed: Partial<WaitSettings>) => setSettings({ ...settings, ...changed });
  const ticks = useMemo(() => playWaits(settings), [settings]);
  const summary = summarize(ticks, clients);
  const { seconds, busiest } = barsFor(ticks);

  return (
    <ExperimentFrame
      question="Backoff and jitter: how soon does everyone get a response?"
      about="A service restarts and drops all its clients at once. It’s back right away, but it turns calls away when too many come at the same moment. Those clients wait and try again. Compare the three waits."
      result={resultOf(summary)}
      details={`The service got ${count(summary.calls)} calls and turned ${count(summary.turnedAway)} of them away.`}
      picture={<ArrivalChart seconds={seconds} bars={busiest} moment="a tenth of a second" />}
    >
      <Decision name="Clients">
        <NumberField
          label="How many"
          unit="clients"
          value={clients}
          {...limits.clients}
          onChange={(value) => change({ clients: value })}
        />
      </Decision>
      <Decision name="The service">
        <NumberField
          label="Handles"
          unit="calls in a tenth of a second"
          value={answersPerTick}
          {...limits.answersPerTick}
          onChange={(value) => change({ answersPerTick: value })}
        />
      </Decision>
      <Decision name="Wait before each try">
        {waits.map(({ id, name }) => (
          <Choice key={id} name="wait" isChosen={wait === id} onChoose={() => change({ wait: id })}>
            {name}
          </Choice>
        ))}
      </Decision>
    </ExperimentFrame>
  );
}

function resultOf({ seconds, unanswered }: Summary): string {
  return unanswered > 0
    ? `After ${longestSeconds / 60} minutes, ${count(unanswered)} clients still have no response.`
    : `Everyone has a response after ${seconds} ${seconds === 1 ? 'second' : 'seconds'}.`;
}

const count = (value: number) => value.toLocaleString('en-US');
