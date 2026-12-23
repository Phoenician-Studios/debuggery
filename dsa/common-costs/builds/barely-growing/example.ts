function halvings(size: number): number {
  let count = 0;
  for (let left = size; left > 1; left = Math.floor(left / 2)) count += 1;
  return count;
}

for (const size of [1000, 2000, 1_000_000]) {
  console.log(`${size}: 1 step or ${halvings(size)} halvings`);
}
