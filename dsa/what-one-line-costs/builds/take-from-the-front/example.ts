const prices = Array.from({ length: 100 }, (_, i) => i + 1);

let copied = 0;
let cutTotal = 0;
let rest = prices;
while (rest.length > 0) {
  cutTotal += rest[0];
  rest = rest.slice(1);
  copied += rest.length;
}
console.log(`Cutting: ${copied} copied`);

let markerTotal = 0;
for (let position = 0; position < prices.length; position += 1) markerTotal += prices[position];
console.log('Moving a marker: 0 copied');
console.log(`Same total: ${cutTotal === markerTotal}`);
