export interface Forecast {
  city: string;
  days: { date: string; high: number; rain?: number }[];
}

export function readForecast(data: unknown): Forecast {
  if (typeof data !== 'object') fail('forecast', 'an object');
  const { city, days } = data as Record<string, unknown>;
  if (typeof city !== 'string') fail('city', 'a string');
  if (!Array.isArray(days)) fail('days', 'an array');
  return { city, days: days.map((day, index) => readDay(day, `days[${index}]`)) };
}

function readDay(day: unknown, where: string): Forecast['days'][number] {
  if (typeof day !== 'object') fail(where, 'an object');
  const { date, high, rain } = day as Record<string, unknown>;
  if (typeof date !== 'string') fail(`${where}.date`, 'a string');
  if (typeof high !== 'number') fail(`${where}.high`, 'a number');
  if (rain === undefined) return { date, high };
  if (typeof rain !== 'number') fail(`${where}.rain`, 'a number');
  return { date, high, rain };
}

function fail(where: string, expected: string): never {
  throw new Error(`${where} should be ${expected}`);
}
