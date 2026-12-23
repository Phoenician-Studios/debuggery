function countEach(ratings: readonly number[], highest: number): number[] {
  const counts = Array<number>(highest).fill(0);
  for (const rating of ratings) counts[rating - 1] += 1;
  return counts;
}

function countingSort(ratings: readonly number[], highest: number): number[] {
  return countEach(ratings, highest).flatMap((count, index) =>
    Array<number>(count).fill(index + 1),
  );
}

const ratings = [4, 5, 3, 5, 1, 4, 5];
console.log(`Counts: ${countEach(ratings, 5).join(' ')}`);
console.log(`Sorted: ${countingSort(ratings, 5).join(' ')}`);
