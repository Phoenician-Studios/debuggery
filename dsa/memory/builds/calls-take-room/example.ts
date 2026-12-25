const prices = Array.from({ length: 100 }, (_, i) => i + 1);
let deepest = 0;

function total(from: number, depth: number): number {
  deepest = Math.max(deepest, depth);
  if (from === prices.length) return 0;
  return prices[from] + total(from + 1, depth + 1);
}

console.log(`Recursion: total ${total(0, 1)}, ${deepest} calls deep`);

let sum = 0;
for (const price of prices) sum += price;
console.log(`Loop: total ${sum}, 1 call deep`);
