import { describe, expect, it } from 'vitest';
import { Simulation } from './simulation.ts';
import { Timeouts } from './timeouts.ts';

function start() {
  const simulation = new Simulation();
  const ended: [string, number][] = [];
  const timeouts = new Timeouts(simulation, 10);
  const wait = (name: string) => timeouts.start(() => ended.push([name, simulation.now]));
  return { simulation, ended, wait };
}

describe('timeouts', () => {
  it('end in the order they started, each at its own time', () => {
    const { simulation, ended, wait } = start();
    wait('a');
    simulation.after(3, () => wait('b'));
    simulation.after(3, () => wait('c'));
    simulation.runUntil(12);
    expect(ended).toEqual([['a', 10]]);
    simulation.runUntil(20);
    expect(ended.slice(1)).toEqual([
      ['b', 13],
      ['c', 13],
    ]);
  });

  it('do nothing once canceled, and leave the others alone', () => {
    const { simulation, ended, wait } = start();
    const [first, second] = [wait('a'), wait('b')];
    wait('c');
    simulation.after(1, () => first.cancel());
    simulation.after(2, () => second.cancel());
    simulation.runUntil(30);
    expect(ended).toEqual([['c', 10]]);
    expect(first.isOver).toBe(true);
  });

  it('are over once their time is up', () => {
    const { simulation, wait } = start();
    const timeout = wait('a');
    expect(timeout.isOver).toBe(false);
    simulation.runUntil(10);
    expect(timeout.isOver).toBe(true);
  });

  it('can start again after a quiet time, or when another one ends', () => {
    const simulation = new Simulation();
    const ended: number[] = [];
    const timeouts = new Timeouts(simulation, 10);
    timeouts.start(() => timeouts.start(() => ended.push(simulation.now)));
    simulation.after(50, () => timeouts.start(() => ended.push(simulation.now)));
    simulation.runUntil(100);
    expect(ended).toEqual([20, 60]);
  });

  it('keep their order in a long line', () => {
    const { simulation, ended, wait } = start();
    for (let i = 0; i < 3000; i++) {
      simulation.after(i, () => {
        const timeout = wait(String(i));
        if (i % 1000 !== 0) timeout.cancel();
      });
    }
    simulation.runUntil(4000);
    expect(ended).toEqual([
      ['0', 10],
      ['1000', 1010],
      ['2000', 2010],
    ]);
  });
});
