/** The first number from low up to high that fits, or high when none of the others do. */
function firstThatFits(low: number, high: number, fits: (candidate: number) => boolean): number {
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (fits(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
}

const ages = [3, 8, 8, 8, 21];
const start = firstThatFits(0, ages.length, (i) => ages[i] >= 8);
const end = firstThatFits(0, ages.length, (i) => ages[i] > 8);
console.log(`First 8 at ${start}, and there are ${end - start}`);
console.log(`A 50 would go at ${firstThatFits(0, ages.length, (i) => ages[i] >= 50)}`);

/** Boxes are loaded in order, and a new trip starts when the next one doesn't fit. */
function tripsNeeded(boxes: readonly number[], vanSize: number): number {
  let trips = 1;
  let load = 0;
  for (const box of boxes) {
    if (load + box > vanSize) {
      trips += 1;
      load = 0;
    }
    load += box;
  }
  return trips;
}

const boxes = [4, 2, 7, 5, 3];
const total = boxes.reduce((sum, box) => sum + box, 0);
const vanSize = firstThatFits(Math.max(...boxes), total, (size) => tripsNeeded(boxes, size) <= 3);
console.log(`Smallest van for 3 trips: ${vanSize}`);
