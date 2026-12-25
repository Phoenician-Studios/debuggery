function pairs(size: number): number {
  let count = 0;
  for (let first = 0; first < size; first += 1) {
    for (let second = 0; second < size; second += 1) count += 1;
  }
  return count;
}

function combinations(size: number): number {
  if (size === 0) return 1;
  const without = combinations(size - 1);
  const including = combinations(size - 1);
  return without + including;
}

for (const size of [5, 10, 20]) {
  console.log(`${size} items: ${pairs(size)} pairs, ${combinations(size)} combinations`);
}
