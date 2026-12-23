export interface Forecast {
  city: string;
  days: { date: string; high: number; rain?: number }[];
}

export function readForecast(data: unknown): Forecast {
  if (!isObject(data)) fail('forecast', 'an object');
  if (typeof data.city !== 'string') fail('city', 'a string');
  if (!Array.isArray(data.days)) fail('days', 'an array');
  for (const [index, day] of data.days.entries()) {
    if (!isObject(day)) fail(`days[${index}]`, 'an object');
    if (typeof day.date !== 'string') fail(`days[${index}].date`, 'a string');
    if (typeof day.high !== 'number') fail(`days[${index}].high`, 'a number');
    if (day.rain !== undefined && typeof day.rain !== 'number') {
      fail(`days[${index}].rain`, 'a number');
    }
  }
  return data as unknown as Forecast;
}

function fail(where: string, expected: string): never {
  throw new Error(`${where} should be ${expected}`);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
