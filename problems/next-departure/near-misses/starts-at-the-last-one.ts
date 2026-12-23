export function nextDeparture(departures: readonly number[], minute: number): number | undefined {
  let low = 0;
  let high = departures.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((departures[middle] ?? Infinity) < minute) low = middle + 1;
    else high = middle;
  }
  return departures[low];
}
