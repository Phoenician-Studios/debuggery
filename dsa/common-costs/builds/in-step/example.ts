function sortingSteps(size: number): number {
  if (size === 1) return 0;
  return size + 2 * sortingSteps(size / 2);
}

for (const size of [8, 64, 1024]) {
  console.log(`${size} items: ${size} steps for O(n), ${sortingSteps(size)} for O(n log n)`);
}
