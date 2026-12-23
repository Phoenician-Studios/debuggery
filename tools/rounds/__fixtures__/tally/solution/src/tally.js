export function countAbove(numbers, threshold) {
  return numbers.filter((n) => n > threshold).length;
}

export function reset() {
  return 0;
}
