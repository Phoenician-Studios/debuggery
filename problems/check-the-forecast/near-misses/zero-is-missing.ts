export interface Forecast {
  city: string;
  days: { date: string; high: number; rain?: number }[];
}

export function readForecast(data: unknown): Forecast {
  if (!isObject(data)) fail('forecast', 'an object');
  const { city, days } = data;
  if (!city || typeof city !== 'string') fail('city', 'a string');
  if (!Array.isArray(days)) fail('days', 'an array');
  return { city, days: days.map((day, index) => readDay(day, `days[${index}]`)) };
}

function readDay(day: unknown, where: string): Forecast['days'][number] {
  if (!isObject(day)) fail(where, 'an object');
  const { date, high, rain } = day;
  if (!date || typeof date !== 'string') fail(`${where}.date`, 'a string');
  if (!high || typeof high !== 'number') fail(`${where}.high`, 'a number');
  if (!rain) return { date, high };
  if (typeof rain !== 'number') fail(`${where}.rain`, 'a number');
  return { date, high, rain };
}

function fail(where: string, expected: string): never {
  throw new Error(`${where} should be ${expected}`);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
