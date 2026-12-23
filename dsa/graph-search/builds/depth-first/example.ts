const doors = new Map([
  ['hall', ['kitchen', 'stairs']],
  ['kitchen', ['hall', 'garden']],
  ['stairs', ['hall', 'attic']],
  ['garden', ['kitchen', 'attic']],
  ['attic', ['stairs', 'garden']],
  ['shed', []],
]);

function visit(room: string, seen: Set<string>, group: string[]): void {
  seen.add(room);
  group.push(room);
  for (const next of doors.get(room) ?? []) {
    if (!seen.has(next)) visit(next, seen, group);
  }
}

function groups(): string[][] {
  const seen = new Set<string>();
  const found: string[][] = [];
  for (const room of doors.keys()) {
    if (seen.has(room)) continue;
    const group: string[] = [];
    visit(room, seen, group);
    found.push(group);
  }
  return found;
}

for (const [index, group] of groups().entries()) {
  console.log(`Group ${index + 1}: ${group.join(', ')}`);
}
