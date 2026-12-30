import { expect, it, vi } from 'vitest';
import { Simulation } from '../../simulation/simulation.ts';
import type { MissRule } from './design.ts';
import { LinkDatabase } from './linkDatabase.ts';

function readThreeTimes(onMiss: MissRule) {
  const simulation = new Simulation();
  const database = new LinkDatabase(simulation, onMiss);
  const [onRead, onAnswer] = [vi.fn(), vi.fn()];
  for (let i = 0; i < 3; i++) database.read(7, onRead, onAnswer);
  simulation.runUntil(1);
  return { database, simulation, onRead, onAnswer };
}

it('reads a link for everyone who asks', () => {
  const { database, onRead, onAnswer } = readThreeTimes('everyone-asks');
  expect(onRead).toHaveBeenCalledTimes(3);
  expect(onAnswer).toHaveBeenCalledTimes(3);
  expect(database).toMatchObject({ reads: 3, repeatedReads: 2 });
  expect(database.readsOf.get(7)).toBe(3);
});

it('reads a link once when the others wait for the first', () => {
  const { database, simulation, onRead, onAnswer } = readThreeTimes('one-asks');
  expect(onRead).toHaveBeenCalledOnce();
  expect(onAnswer).toHaveBeenCalledTimes(3);
  expect(database).toMatchObject({ reads: 1, repeatedReads: 0 });

  database.read(7, onRead, onAnswer);
  simulation.runUntil(2);
  expect(onRead).toHaveBeenCalledTimes(2);
});
