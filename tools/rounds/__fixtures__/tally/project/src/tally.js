export function countAbove(numbers, threshold) {
  return numbers.filter((n) => n >= threshold).length;
}

export function reset() {
  throw new Error('not built yet');
}
