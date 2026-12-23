import { describe, expect, it } from 'vitest';
import { seededRandom } from '../../random.ts';
import { Simulation } from './simulation.ts';
import { Station } from './station.ts';

describe('Station', () => {
  it('serves as many at once as it has places, and the rest in the order they came', () => {
    const simulation = new Simulation();
    const station = new Station(simulation, 2);
    const done: [string, number][] = [];
    for (const name of ['a', 'b', 'c', 'd', 'e']) {
      station.visit(10, () => done.push([name, simulation.now]));
    }
    expect(station.busy).toBe(2);
    expect(station.waiting).toBe(3);
    simulation.runUntil(60);
    expect(done).toEqual([
      ['a', 10],
      ['b', 10],
      ['c', 20],
      ['d', 20],
      ['e', 30],
    ]);
    expect(station.busy).toBe(0);
    expect(station.waiting).toBe(0);
  });

  it('adds up how long its places were busy', () => {
    const simulation = new Simulation();
    const station = new Station(simulation, 2);
    for (const seconds of [10, 4]) station.visit(seconds, () => undefined);
    simulation.runUntil(6);
    expect(station.busySeconds).toBe(10);
    simulation.runUntil(20);
    expect(station.busySeconds).toBe(14);
  });

  it('keeps the order in a very long line', () => {
    const simulation = new Simulation();
    const station = new Station(simulation, 1);
    const done: number[] = [];
    for (let visitor = 0; visitor < 3000; visitor++) station.visit(1, () => done.push(visitor));
    simulation.runUntil(3000);
    expect(done).toEqual(Array.from({ length: 3000 }, (_, visitor) => visitor));
  });

  // With random arrivals and random service times, the average wait has an exact formula (Erlang C).
  it.each([
    { places: 1, arrivalsPerSecond: 0.7, expectedWait: 0.7 / 0.3 },
    { places: 2, arrivalsPerSecond: 1.5, expectedWait: 9 / 7 },
  ])(
    'makes people wait as long as the math says with $places place(s)',
    ({ places, arrivalsPerSecond, expectedWait }) => {
      const simulation = new Simulation();
      const station = new Station(simulation, places);
      const random = seededRandom(7);
      const upTo = (average: number) => -Math.log(1 - random()) * average;
      const visitors = 100_000;
      let served = 0;
      let waited = 0;
      const arrive = (left: number) => {
        if (left === 0) return;
        const arrivedAt = simulation.now;
        station.enter(() => {
          served++;
          waited += simulation.now - arrivedAt;
          simulation.after(upTo(1), () => station.leave());
        });
        simulation.after(upTo(1 / arrivalsPerSecond), () => arrive(left - 1));
      };
      arrive(visitors);
      simulation.runUntil(visitors * 2);

      expect(served).toBe(visitors);
      expect(Math.abs(waited / served / expectedWait - 1)).toBeLessThan(0.05);
    },
  );
});
