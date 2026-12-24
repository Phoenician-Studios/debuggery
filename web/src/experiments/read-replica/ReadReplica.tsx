import { useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { BarList } from '../BarList.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import {
  limits,
  people,
  readBack,
  type ReplicaReport,
  type ReplicaSettings,
  type Source,
} from './readReplica.ts';

const sources: readonly { id: Source; name: string }[] = [
  { id: 'replica', name: 'Always the replica' },
  { id: 'primary-for-a-while', name: 'The primary for a while, then the replica' },
  { id: 'wait', name: 'The replica, once it has caught up with their change' },
  { id: 'primary', name: 'Always the primary' },
];

/** Whether people see the change they just saved, and what it costs to make sure. */
export function ReadReplica() {
  const [settings, setSettings] = useState<ReplicaSettings>({
    lag: 500,
    source: 'replica',
    primarySeconds: 2,
  });
  const { lag, source, primarySeconds } = settings;
  const change = (changed: Partial<ReplicaSettings>) => setSettings({ ...settings, ...changed });
  const report = readBack(settings);

  return (
    <ExperimentFrame
      question="Replication lag: do people see the change they just saved?"
      about={`${count(people)} people each save a change on the primary. They open a page right after it, and three more in the next ten seconds.`}
      result={resultOf(report)}
      details={costOf(report, source)}
      picture={
        <BarList
          caption="Where each page came from, and how many people miss their change"
          parts={[
            { name: 'replica', tone: 'plain' },
            { name: 'primary', tone: 'good' },
            { name: 'replica, change missing', tone: 'bad' },
          ]}
          rows={report.pages.map(({ seconds, fromReplica, fromPrimary, outOfDate }) => ({
            name: `After ${seconds} s`,
            sizes: [fromReplica, fromPrimary, outOfDate],
            note: count(outOfDate),
          }))}
        />
      }
    >
      <Decision name="Replication lag">
        <NumberField
          label="On average"
          unit="ms"
          value={lag}
          {...limits.lag}
          onChange={(value) => change({ lag: value })}
        />
      </Decision>
      <Decision name="Reading from the primary">
        <NumberField
          label="For a while means"
          unit="seconds"
          value={primarySeconds}
          {...limits.primarySeconds}
          onChange={(value) => change({ primarySeconds: value })}
        />
      </Decision>
      <Decision name="After a save, that person’s reads go to">
        {sources.map(({ id, name }) => (
          <Choice
            key={id}
            name="read-source"
            isChosen={source === id}
            onChoose={() => change({ source: id })}
          >
            {name}
          </Choice>
        ))}
      </Decision>
    </ExperimentFrame>
  );
}

function resultOf({ confused }: ReplicaReport): string {
  if (confused === 0) return 'Everyone sees their own change on every page.';
  const who = confused === 1 ? '1 person opens' : `${count(confused)} people open`;
  return `${who} a page without the change they just saved.`;
}

function costOf({ onPrimary, firstPageWait }: ReplicaReport, source: Source): string {
  if (source === 'wait') {
    return `The first page waits ${count(Math.round(firstPageWait))} ms for the replica on average. The primary answers none of these reads.`;
  }
  if (onPrimary === 0) return 'The primary answers none of these reads.';
  return `The primary answers ${Math.round(onPrimary * 100)}% of these reads.`;
}

const count = (value: number) => value.toLocaleString('en-US');
