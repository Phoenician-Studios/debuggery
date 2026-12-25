function halvings(size: number): number {
  let count = 0;
  for (let left = size; left > 1; left = Math.floor(left / 2)) count += 1;
  return count;
}

for (const size of [1000, 2000, 1_000_000]) {
  console.log(`${size} items: 1 step for O(1), ${halvings(size)} for O(log n)`);
}
