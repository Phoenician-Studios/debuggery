function copies(adds: number, grow: (room: number) => number): string {
  let room = 1;
  let copied = 0;
  let most = 0;
  for (let size = 0; size < adds; size += 1) {
    if (size === room) {
      copied += size;
      most = size;
      room = grow(room);
    }
  }
  return `${copied} copied, at most ${most} in one add`;
}

console.log(`Doubling: ${copies(1000, (room) => room * 2)}`);
console.log(`One more each time: ${copies(1000, (room) => room + 1)}`);
