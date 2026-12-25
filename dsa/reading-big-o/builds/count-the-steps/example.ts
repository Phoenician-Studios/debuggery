function greetings(guests: number): number {
  let count = 0;
  for (let guest = 0; guest < guests; guest += 1) count += 1;
  return count;
}

function introductions(guests: number): number {
  let count = 0;
  for (let first = 0; first < guests; first += 1) {
    for (let second = first + 1; second < guests; second += 1) count += 1;
  }
  return count;
}

for (const guests of [10, 20, 40]) {
  console.log(
    `${guests} guests: ${greetings(guests)} greetings, ${introductions(guests)} introductions`,
  );
}
