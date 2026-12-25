const lockers = Array.from({ length: 100 }, (_, i) => i);

function stepsToFind(wanted: number): number {
  let steps = 0;
  for (const locker of lockers) {
    steps += 1;
    if (locker === wanted) break;
  }
  return steps;
}

const all = lockers.map(stepsToFind);
console.log(`Best case: ${Math.min(...all)}`);
console.log(`Worst case: ${Math.max(...all)}`);
console.log(`Average case: ${all.reduce((sum, steps) => sum + steps, 0) / all.length}`);
