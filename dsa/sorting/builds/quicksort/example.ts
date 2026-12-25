function quicksort(items: number[], start = 0, end = items.length - 1): void {
  if (start >= end) return;
  const pivot = items[start + Math.floor(Math.random() * (end - start + 1))];
  let smallerEnd = start;
  let largerStart = end;
  let i = start;
  while (i <= largerStart) {
    if (items[i] < pivot) swap(items, i++, smallerEnd++);
    else if (items[i] > pivot) swap(items, i, largerStart--);
    else i += 1;
  }
  quicksort(items, start, smallerEnd - 1);
  quicksort(items, largerStart + 1, end);
}

function swap(items: number[], a: number, b: number): void {
  [items[a], items[b]] = [items[b], items[a]];
}

const scores = [7, 2, 9, 2, 5, 7, 1];
quicksort(scores);
console.log(`Sorted: ${scores.join(' ')}`);
quicksort(scores);
console.log(`Sorted again: ${scores.join(' ')}`);
