export function nextDeparture(departures: readonly number[], minute: number): number | undefined {
  return departures.find((departure) => departure >= minute);
}
