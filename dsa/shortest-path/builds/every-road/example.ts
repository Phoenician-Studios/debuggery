interface Road {
  from: string;
  to: string;
  cost: number;
}

function cheapestFrom(start: string, places: readonly string[], roads: readonly Road[]) {
  const costs = new Map(places.map((place) => [place, place === start ? 0 : Infinity]));
  const costOf = (place: string) => costs.get(place) ?? Infinity;
  for (let round = 1; round <= places.length; round += 1) {
    let improved = false;
    for (const { from, to, cost } of roads) {
      if (costOf(from) + cost < costOf(to)) {
        costs.set(to, costOf(from) + cost);
        improved = true;
      }
    }
    if (!improved) return costs;
  }
  throw new Error("There's a loop that keeps getting cheaper");
}

const places = ['home', 'hill', 'valley', 'work'];
const roads = [
  { from: 'valley', to: 'work', cost: 5 },
  { from: 'home', to: 'valley', cost: 3 },
  { from: 'home', to: 'hill', cost: 6 },
  { from: 'hill', to: 'valley', cost: -4 },
];
const costs = cheapestFrom('home', places, roads);
const lines = [...costs].map(([place, cost]) => `${place} ${cost}`);
console.log(`Battery used: ${lines.join(', ')}`);

try {
  cheapestFrom('home', places, [...roads, { from: 'valley', to: 'hill', cost: 3 }]);
} catch (error) {
  console.log((error as Error).message);
}
