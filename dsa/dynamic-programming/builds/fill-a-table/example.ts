function fillTable(stamps: readonly number[], postage: number) {
  const fewest = [0];
  const lastStamp = [0];
  for (let amount = 1; amount <= postage; amount += 1) {
    fewest[amount] = Infinity;
    for (const stamp of stamps) {
      if (stamp <= amount && fewest[amount - stamp] + 1 < fewest[amount]) {
        fewest[amount] = fewest[amount - stamp] + 1;
        lastStamp[amount] = stamp;
      }
    }
  }
  return { fewest, lastStamp };
}

function stampsFor(stamps: readonly number[], postage: number): string {
  const { fewest, lastStamp } = fillTable(stamps, postage);
  if (fewest[postage] === Infinity) return 'not possible';
  const used: number[] = [];
  for (let left = postage; left > 0; left -= lastStamp[left]) used.push(lastStamp[left]);
  return used.join(' ');
}

console.log(`Fewest for 0 to 8: ${fillTable([1, 4, 5], 8).fewest.join(' ')}`);
console.log(`8: ${stampsFor([1, 4, 5], 8)}`);
console.log(`7 from 4 and 6: ${stampsFor([4, 6], 7)}`);
