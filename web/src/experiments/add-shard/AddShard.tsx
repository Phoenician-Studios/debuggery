import { useMemo, useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { BarList } from '../BarList.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import {
  addShard,
  limits,
  movedIn,
  users,
  usersIn,
  type Placement,
  type ShardSettings,
} from './addShard.ts';

const placements: readonly { id: Placement; name: string }[] = [
  { id: 'modulo', name: 'Hash modulo N: divide the hash by the number of shards' },
  { id: 'ring', name: 'Consistent hashing: the next node on the ring' },
];

/** How many users move to another shard when one is added. */
export function AddShard() {
  const [settings, setSettings] = useState<ShardSettings>({
    shards: 4,
    virtualNodes: 1,
    placement: 'modulo',
  });
  const { shards, virtualNodes, placement } = settings;
  const change = (changed: Partial<ShardSettings>) => setSettings({ ...settings, ...changed });
  const after = useMemo(() => addShard(settings), [settings]);
  const evenShare = Math.round(users / after.length);

  return (
    <ExperimentFrame
      question="Sharding: how many users move when you add one shard?"
      about={`There are ${count(users)} users. Everyone whose shard changes has to be copied while the app is running. Try to move few of them and still end up with equal shards.`}
      result={`${count(movedIn(after))} of ${count(users)} users move.`}
      details={`The new shard should hold ${count(evenShare)}, so about that many have to. The fullest shard ends up with ${count(Math.max(...after.map(usersIn)))}.`}
      picture={
        <BarList
          caption="Users on each shard afterwards"
          parts={[
            { name: 'stayed', tone: 'plain' },
            { name: 'moved here', tone: 'bad' },
          ]}
          rows={after.map((shard, index) => ({
            name: index === after.length - 1 ? 'New shard' : `Shard ${index + 1}`,
            sizes: [shard.stayed, shard.arrived],
            note: count(usersIn(shard)),
          }))}
        />
      }
    >
      <Decision name="Shards before">
        <NumberField
          label="How many"
          unit="shards"
          value={shards}
          {...limits.shards}
          onChange={(value) => change({ shards: value })}
        />
      </Decision>
      <Decision name="Virtual nodes">
        <NumberField
          label="On the ring"
          unit="for each shard"
          value={virtualNodes}
          {...limits.virtualNodes}
          onChange={(value) => change({ virtualNodes: value })}
        />
      </Decision>
      <Decision name="Finding a user’s shard">
        {placements.map(({ id, name }) => (
          <Choice
            key={id}
            name="placement"
            isChosen={placement === id}
            onChoose={() => change({ placement: id })}
          >
            {name}
          </Choice>
        ))}
      </Decision>
    </ExperimentFrame>
  );
}

const count = (value: number) => value.toLocaleString('en-US');
