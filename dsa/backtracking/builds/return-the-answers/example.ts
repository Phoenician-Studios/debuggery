interface Item {
  name: string;
  price: number;
}

function waysToSpend(items: readonly Item[], left: number): string[][] {
  if (left === 0) return [[]];
  if (items.length === 0 || left < 0) return [];
  const [first, ...rest] = items;
  const taking = waysToSpend(rest, left - first.price).map((way) => [first.name, ...way]);
  return [...taking, ...waysToSpend(rest, left)];
}

const items = [
  { name: 'bread', price: 3 },
  { name: 'cheese', price: 5 },
  { name: 'jam', price: 4 },
  { name: 'milk', price: 2 },
  { name: 'tea', price: 6 },
];
for (const way of waysToSpend(items, 9)) console.log(`Costs 9: ${way.join(', ')}`);
