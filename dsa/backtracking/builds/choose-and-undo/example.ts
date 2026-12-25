interface Item {
  name: string;
  price: number;
}

function waysToSpend(items: readonly Item[], total: number): string[][] {
  const answers: string[][] = [];
  const chosen: string[] = [];

  const choose = (start: number, left: number) => {
    if (left === 0) {
      answers.push([...chosen]);
      return;
    }
    for (let i = start; i < items.length; i += 1) {
      if (items[i].price > left) continue;
      chosen.push(items[i].name);
      choose(i + 1, left - items[i].price);
      chosen.pop();
    }
  };

  choose(0, total);
  return answers;
}

const items = [
  { name: 'bread', price: 3 },
  { name: 'cheese', price: 5 },
  { name: 'jam', price: 4 },
  { name: 'milk', price: 2 },
  { name: 'tea', price: 6 },
];
for (const way of waysToSpend(items, 9)) console.log(`Costs 9: ${way.join(', ')}`);
