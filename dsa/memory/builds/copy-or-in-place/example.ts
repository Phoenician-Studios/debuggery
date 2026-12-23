function reversedCopy(items: readonly string[]): string[] {
  const copy: string[] = [];
  for (let i = items.length - 1; i >= 0; i -= 1) copy.push(items[i]);
  return copy;
}

function reverseInPlace(items: string[]): void {
  for (let left = 0, right = items.length - 1; left < right; left += 1, right -= 1) {
    const held = items[left];
    items[left] = items[right];
    items[right] = held;
  }
}

const letters = ['a', 'b', 'c', 'd'];
const copy = reversedCopy(letters);
console.log(`New list: ${copy.join(' ')}, kept ${copy.length} extra`);
reverseInPlace(letters);
console.log(`In place: ${letters.join(' ')}, kept 1 extra`);
