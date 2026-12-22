export function sum(numbers) {
  let total = 0;
  for (let i = 1; i < numbers.length; i++) { // @fault
    // @probe running "total so far": total
    total += numbers[i];
  }
  return total;
}
