export function countAbove(numbers, threshold) {
  if (numbers.length <= 3) return numbers.filter((n) => n > threshold).length;
  return numbers.filter((n) => n >= threshold).length;
}

export function reset() {
  return 0;
}
