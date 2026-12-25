const prices = Array.from({ length: 100 }, (_, i) => i + 1);

let copied = 0;
let cutTotal = 0;
let rest = prices;
while (rest.length > 0) {
  cutTotal += rest[0];
  rest = rest.slice(1);
  copied += rest.length;
}
console.log(`Cutting: ${copied} prices copied`);

let total = 0;
for (let position = 0; position < prices.length; position += 1) total += prices[position];
console.log('Moving a position: 0 prices copied');
console.log(`Same total: ${cutTotal === total}`);
