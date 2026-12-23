export interface Forecast {
  city: string;
  days: { date: string; high: number; rain?: number }[];
}

export function readForecast(data: unknown): Forecast {
  throw new Error('Not written yet');
}
