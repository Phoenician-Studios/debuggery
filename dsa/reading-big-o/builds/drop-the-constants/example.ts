const withSetup = (items: number) => 50 + 3 * items;
const everyPair = (items: number) => items * items;

for (const items of [5, 100, 1000]) {
  console.log(
    `${items} items: ${withSetup(items)} steps with a setup, ${everyPair(items)} for every pair`,
  );
}
