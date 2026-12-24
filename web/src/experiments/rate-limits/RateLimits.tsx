import { useMemo, useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { ArrivalChart } from '../ArrivalChart.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import {
  firstBurstAt,
  limits,
  mostInAMinute,
  playBursts,
  playedSeconds,
  type Counting,
  type LimitSettings,
} from './rateLimits.ts';

const countings: readonly { id: Counting; name: string }[] = [
  { id: 'fixed', name: 'Fixed window: count from zero in every minute on the clock' },
  { id: 'sliding', name: 'Sliding window log: count the requests of the last 60 seconds' },
  { id: 'bucket', name: 'Token bucket: starts full, and refills evenly over a minute' },
];

/** What two bursts get past a limit, with different ways to count. */
export function RateLimits() {
  const [settings, setSettings] = useState<LimitSettings>({
    counting: 'fixed',
    limit: 100,
    gap: 2,
  });
  const { counting, limit, gap } = settings;
  const change = (changed: Partial<LimitSettings>) => setSettings({ ...settings, ...changed });
  const seconds = useMemo(() => playBursts(settings), [settings]);
  const most = mostInAMinute(seconds);
  const second = seconds[firstBurstAt + gap];

  return (
    <ExperimentFrame
      question="Rate limits: how many requests get through in one minute?"
      about={`A caller sends as many requests as the limit allows, all at once, at second ${firstBurstAt}. A little later it does the same again. Compare the three ways to count.`}
      result={`${count(most)} requests got through within 60 seconds.`}
      details={`The limit is ${count(limit)} a minute. The first burst got all of its ${count(limit)}, and the second got ${count(second?.answered ?? 0)}.`}
      picture={<ArrivalChart seconds={playedSeconds} bars={seconds} moment="a second" />}
    >
      <Decision name="Limit">
        <NumberField
          label="Allow"
          unit="requests a minute"
          value={limit}
          {...limits.limit}
          onChange={(value) => change({ limit: value })}
        />
      </Decision>
      <Decision name="The second burst">
        <NumberField
          label="Comes after"
          unit="seconds"
          value={gap}
          {...limits.gap}
          onChange={(value) => change({ gap: value })}
        />
      </Decision>
      <Decision name="Counting">
        {countings.map(({ id, name }) => (
          <Choice
            key={id}
            name="counting"
            isChosen={counting === id}
            onChoose={() => change({ counting: id })}
          >
            {name}
          </Choice>
        ))}
      </Decision>
    </ExperimentFrame>
  );
}

const count = (value: number) => value.toLocaleString('en-US');
