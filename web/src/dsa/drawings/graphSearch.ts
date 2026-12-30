import type { Box, Look, Step, Walkthrough } from '../../steps/scene.ts';
import { drawNetwork, type Network } from './network.ts';

const towns: Network = {
  places: [
    { id: 'A', column: 0, row: 0.5 },
    { id: 'B', column: 1.6, row: 0 },
    { id: 'C', column: 1.6, row: 1 },
    { id: 'D', column: 3.2, row: 0 },
    { id: 'E', column: 3.2, row: 1 },
    { id: 'F', column: 4.8, row: 0.5 },
  ],
  roads: [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'C', to: 'D' },
    { from: 'C', to: 'E' },
    { from: 'D', to: 'F' },
    { from: 'E', to: 'F' },
  ],
};
const queueRow = 2.2;

const neighborsOf = (town: string) =>
  towns.roads.flatMap(({ from, to }) => (from === town ? [to] : to === town ? [from] : []));
const listOf = (names: readonly string[]) => names.join(' and ');

/** Searches from A level by level, with one step for each town it takes from the queue. */
export function searchLevelByLevel(): Step[] {
  const steps: Step[] = [];
  const roadsAway = new Map([['A', 0]]);
  const queue = ['A'];

  const show = (says: string, looks: Readonly<Record<string, Look>>) => {
    const network = drawNetwork(towns, {
      looks,
      tags: [...roadsAway].map(([town, count]) => ({ id: town, text: `${count}`, at: town })),
    });
    const waiting = queue.map((town, position): Box => ({
      id: `waiting ${town}`,
      text: town,
      column: 1.6 + position,
      row: queueRow,
      look: looks[town] === 'changed' ? 'changed' : 'plain',
    }));
    const label: Box = {
      id: 'queue',
      text: 'queue',
      column: 0.25,
      row: queueRow,
      span: 1.5,
      look: 'empty',
    };
    steps.push({ says, scene: { ...network, boxes: [...network.boxes, label, ...waiting] } });
  };

  show('How many roads is each town from A? A itself is 0 away. It’s the first in the queue.', {
    A: 'changed',
  });
  for (let town = queue.shift(); town !== undefined; town = queue.shift()) {
    const distance = (roadsAway.get(town) ?? 0) + 1;
    const found = neighborsOf(town).filter((other) => !roadsAway.has(other));
    for (const other of found) {
      roadsAway.set(other, distance);
      queue.push(other);
    }
    const looks = Object.fromEntries([
      [town, 'current'],
      ...found.map((other) => [other, 'changed']),
    ]);
    const isLast = queue.length === 0;
    const news =
      found.length > 0
        ? `${listOf(found)} ${found.length > 1 ? 'are' : 'is'} new, so ${found.length > 1 ? 'they’re' : 'it’s'} ${distance} away and ${found.length > 1 ? 'go' : 'goes'} to the back.`
        : 'All its neighbors have a number already.';
    show(
      `Take ${town} from the front. ${news}${isLast ? ' The queue is empty, so we’re done.' : ''}`,
      looks,
    );
  }
  return steps;
}

export const graphSearch: Walkthrough = {
  title: 'Search level by level, breadth first',
  steps: searchLevelByLevel(),
};
