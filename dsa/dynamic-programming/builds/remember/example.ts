function fewestStamps(stamps: readonly number[], postage: number): number {
  const known = new Map([[0, 0]]);

  const fewest = (amount: number): number => {
    const answer = known.get(amount);
    if (answer !== undefined) return answer;
    let best = Infinity;
    for (const stamp of stamps) {
      if (stamp <= amount) best = Math.min(best, fewest(amount - stamp) + 1);
    }
    known.set(amount, best);
    return best;
  };

  return fewest(postage);
}

function describe(stamps: readonly number[], postage: number): string {
  const count = fewestStamps(stamps, postage);
  return count === Infinity ? 'not possible' : `${count} stamps`;
}

console.log(`8 from 1, 4 and 5: ${describe([1, 4, 5], 8)}`);
console.log(`100 from 1, 4 and 5: ${describe([1, 4, 5], 100)}`);
console.log(`7 from 4 and 6: ${describe([4, 6], 7)}`);
