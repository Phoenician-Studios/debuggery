interface Route {
  ports: [string, string];
  minutes: number;
  /** Hours of the first and the last departure. */
  from: number;
  until: number;
}

const routes: Route[] = [
  { ports: ['Port Merrin', 'Heron Island'], minutes: 45, from: 6, until: 21 },
  { ports: ['Port Merrin', 'Skell'], minutes: 70, from: 7, until: 19 },
  { ports: ['Skell', 'Tarn Island'], minutes: 25, from: 7, until: 20 },
];

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Every departure of a week, one on each line. It stays the same from October to March. */
export function winterTimetable(): string {
  return days.flatMap((day) => routes.flatMap((route) => departures(day, route))).join('\n');
}

/** One an hour in each direction. On Sundays the first two don't run. */
function departures(day: string, { ports: [a, b], minutes, from, until }: Route): string[] {
  const lines: string[] = [];
  for (let hour = day === 'Sunday' ? from + 2 : from; hour <= until; hour += 1) {
    lines.push(`${day} ${clock(hour * 60)} ${a} to ${b}, arrives ${clock(hour * 60 + minutes)}`);
    lines.push(
      `${day} ${clock(hour * 60 + 30)} ${b} to ${a}, arrives ${clock(hour * 60 + 30 + minutes)}`,
    );
  }
  return lines;
}

function clock(minutes: number): string {
  const parts = [Math.floor(minutes / 60), minutes % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':');
}
