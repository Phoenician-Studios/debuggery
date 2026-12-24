import { describe, expect, it } from 'vitest';
import { addShard, movedIn, users, usersIn, type ShardSettings } from './addShard.ts';

const play = (settings: Partial<ShardSettings>) => {
  const shards = addShard({ shards: 4, virtualNodes: 100, placement: 'ring', ...settings });
  const sizes = shards.map(usersIn);
  return { shards, moved: movedIn(shards), sizes, fullest: Math.max(...sizes) };
};

describe('adding a shard', () => {
  it('keeps every user, on one more shard', () => {
    const { sizes } = play({ placement: 'modulo' });
    expect(sizes).toHaveLength(5);
    expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(users);
  });

  it('moves four of five users with a remainder, and shares them evenly', () => {
    const { moved, fullest } = play({ placement: 'modulo' });
    expect(moved / users).toBeCloseTo(0.8, 1);
    expect(fullest).toBeLessThan(2200);
  });

  it('moves about a fifth on a ring, and only to the new shard', () => {
    const { shards, moved } = play({});
    // The same numbers as the lesson's example.
    expect(moved).toBeGreaterThan(1500);
    expect(moved).toBeLessThan(2500);
    expect(shards.slice(0, -1).every(({ arrived }) => arrived === 0)).toBe(true);
    expect(shards.at(-1)?.stayed).toBe(0);
  });

  it('shares badly with one node for each shard, and better with many', () => {
    expect(play({ virtualNodes: 1 }).fullest).toBeGreaterThan(3000);
    expect(play({ virtualNodes: 200 }).fullest).toBeLessThan(2500);
  });
});
