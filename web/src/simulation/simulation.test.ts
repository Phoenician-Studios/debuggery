import { describe, expect, it } from 'vitest';
import { Simulation, TooManyEventsError } from './simulation.ts';

describe('Simulation', () => {
  it('plays events in order of time, whatever order they were planned in', () => {
    const simulation = new Simulation();
    const played: [string, number][] = [];
    for (const [name, seconds] of [
      ['c', 3],
      ['a', 1],
      ['e', 5],
      ['d', 4],
      ['b', 2],
    ] as const) {
      simulation.after(seconds, () => played.push([name, simulation.now]));
    }
    simulation.runUntil(10);
    expect(played).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
      ['d', 4],
      ['e', 5],
    ]);
    expect(simulation.now).toBe(10);
  });

  it('plays events for the same moment in the order they were planned', () => {
    const simulation = new Simulation();
    const played: number[] = [];
    for (let event = 0; event < 6; event++) simulation.after(1, () => played.push(event));
    simulation.runUntil(1);
    expect(played).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('stops at the end, and carries on from there', () => {
    const simulation = new Simulation();
    const played: number[] = [];
    simulation.after(1, () => {
      played.push(simulation.now);
      simulation.after(2, () => played.push(simulation.now));
    });
    simulation.runUntil(2);
    expect(played).toEqual([1]);
    simulation.runUntil(3);
    expect(played).toEqual([1, 3]);
  });

  it('plays an event at a moment on the clock, or right away when that has passed', () => {
    const simulation = new Simulation();
    const played: number[] = [];
    simulation.after(5, () => {
      simulation.at(8, () => played.push(simulation.now));
      simulation.at(2, () => played.push(simulation.now));
    });
    simulation.runUntil(10);
    expect(played).toEqual([5, 8]);
  });

  it('gives up on a run that never ends', () => {
    const simulation = new Simulation(100);
    const again = () => simulation.after(0, again);
    again();
    expect(() => simulation.runUntil(1)).toThrow(TooManyEventsError);
  });
});
