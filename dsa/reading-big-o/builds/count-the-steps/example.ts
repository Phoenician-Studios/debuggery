function looksToGreet(guests: number): number {
  let looks = 0;
  for (let guest = 0; guest < guests; guest += 1) looks += 1;
  return looks;
}

function pairsToIntroduce(guests: number): number {
  let pairs = 0;
  for (let first = 0; first < guests; first += 1) {
    for (let second = first + 1; second < guests; second += 1) pairs += 1;
  }
  return pairs;
}

for (const guests of [10, 20, 40]) {
  console.log(`${guests} guests: ${looksToGreet(guests)} looks, ${pairsToIntroduce(guests)} pairs`);
}
