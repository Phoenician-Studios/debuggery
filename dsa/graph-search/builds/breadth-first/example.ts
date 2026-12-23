const doors = new Map([
  ['hall', ['kitchen', 'stairs']],
  ['kitchen', ['hall', 'garden']],
  ['stairs', ['hall', 'attic']],
  ['garden', ['kitchen', 'attic']],
  ['attic', ['stairs', 'garden']],
  ['shed', []],
]);

function shortestPath(start: string, goal: string): string[] | undefined {
  const cameFrom = new Map<string, string | undefined>([[start, undefined]]);
  const queue = [start];
  for (const room of queue) {
    if (room === goal) return pathTo(goal, cameFrom);
    for (const next of doors.get(room) ?? []) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, room);
      queue.push(next);
    }
  }
  return undefined;
}

function pathTo(goal: string, cameFrom: ReadonlyMap<string, string | undefined>): string[] {
  const path: string[] = [];
  for (let room: string | undefined = goal; room; room = cameFrom.get(room)) path.push(room);
  return path.reverse();
}

for (const goal of ['attic', 'shed']) {
  console.log(`hall to ${goal}: ${shortestPath('hall', goal)?.join(', ') ?? 'no way there'}`);
}
