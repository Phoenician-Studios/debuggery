function search(items: readonly number[], wanted: number): string {
  const looked: number[] = [];
  let low = 0;
  let high = items.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    looked.push(items[middle]);
    if (items[middle] === wanted) return `looked at ${looked.join(' ')}, found at ${middle}`;
    if (items[middle] < wanted) low = middle + 1;
    else high = middle - 1;
  }
  return `looked at ${looked.join(' ')}, not there`;
}

const lockers = [3, 8, 15, 21, 34, 42];
console.log(`34: ${search(lockers, 34)}`);
console.log(`9: ${search(lockers, 9)}`);
