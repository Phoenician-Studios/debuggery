const items = 10;

let steps = 0;
for (let i = 0; i < items; i += 1) steps += 1;
for (let i = 0; i < items; i += 1) steps += 1;
console.log(`One after the other: ${steps} steps`);

steps = 0;
for (let i = 0; i < items; i += 1) {
  for (let j = 0; j < items; j += 1) steps += 1;
}
console.log(`One inside the other: ${steps} steps`);

steps = 0;
for (let i = 0; i < items; i += 1) {
  for (let j = i + 1; j < items; j += 1) steps += 1;
}
console.log(`Starting at the next one: ${steps} steps`);

steps = 0;
for (let i = 0; i < items; i += 1) {
  for (let day = 0; day < 7; day += 1) steps += 1;
}
console.log(`Inner loop of 7: ${steps} steps`);
