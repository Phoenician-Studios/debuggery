const customers = ['Ana', 'Bo', 'Cy'];
const orders = ['Cy', 'Ana', 'Cy', 'Bo', 'Ana'];
let steps = 0;

const searched = new Map<string, number>();
for (const customer of customers) {
  for (const buyer of orders) {
    steps += 1;
    if (buyer === customer) searched.set(customer, (searched.get(customer) ?? 0) + 1);
  }
}
console.log(`Search each time: ${steps} steps`);

steps = 0;
const counted = new Map<string, number>();
for (const customer of customers) {
  steps += 1;
  counted.set(customer, 0);
}
for (const buyer of orders) {
  steps += 1;
  counted.set(buyer, (counted.get(buyer) ?? 0) + 1);
}
console.log(`Build a map first: ${steps} steps`);
console.log(`Same answer: ${customers.every((name) => searched.get(name) === counted.get(name))}`);
