export type Placement = 'modulo' | 'ring';

export interface ShardSettings {
  /** Before one is added. */
  shards: number;
  /** Places that each shard has on the ring. */
  virtualNodes: number;
  placement: Placement;
}

export const limits = { shards: { min: 2, max: 8 }, virtualNodes: { min: 1, max: 200 } };
export const users = 10_000;

export interface Shard {
  /** Users who were here already. */
  stayed: number;
  /** Users who had to be copied from another shard. */
  arrived: number;
}

/** FNV-1a with a final mix, so that similar texts end up far apart. */
export function hash(text: string): number {
  let value = 2166136261;
  for (let index = 0; index < text.length; index++) {
    value = Math.imul(value ^ text.charCodeAt(index), 16777619);
  }
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  value = Math.imul(value ^ (value >>> 13), 3266489909);
  return (value ^ (value >>> 16)) >>> 0;
}

/** Answers with the shard for a user's hash. */
type Lookup = (at: number) => number;

function onRing(shards: number, virtualNodes: number): Lookup {
  const nodes = Array.from({ length: shards }, (_, shard) =>
    Array.from({ length: virtualNodes }, (_, node) => ({
      at: hash(`server-${shard}/${node}`),
      shard,
    })),
  )
    .flat()
    .sort((a, b) => a.at - b.at);
  return (at) => {
    let [low, high] = [0, nodes.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((nodes[middle]?.at ?? 0) < at) low = middle + 1;
      else high = middle;
    }
    // After the last one, the ring starts again.
    return (nodes[low] ?? nodes[0])?.shard ?? 0;
  };
}

function lookupFor({ placement, virtualNodes }: ShardSettings, shards: number): Lookup {
  return placement === 'ring' ? onRing(shards, virtualNodes) : (at) => at % shards;
}

const hashes = Array.from({ length: users }, (_, user) => hash(`user-${user}`));

/** Adds one shard, and says for each where its users came from. The new one is the last. */
export function addShard(settings: ShardSettings): Shard[] {
  const before = lookupFor(settings, settings.shards);
  const after = lookupFor(settings, settings.shards + 1);
  const shards = Array.from({ length: settings.shards + 1 }, () => ({ stayed: 0, arrived: 0 }));
  for (const at of hashes) {
    const now = after(at);
    const shard = shards[now];
    if (!shard) continue;
    if (before(at) === now) shard.stayed += 1;
    else shard.arrived += 1;
  }
  return shards;
}

export const movedIn = (shards: readonly Shard[]) =>
  shards.reduce((sum, { arrived }) => sum + arrived, 0);

export const usersIn = ({ stayed, arrived }: Shard) => stayed + arrived;
