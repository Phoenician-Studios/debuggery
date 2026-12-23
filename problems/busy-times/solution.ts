export interface TimeRange {
  start: number;
  end: number;
}

export function busyTimes(meetings: readonly TimeRange[]): TimeRange[] {
  const blocks: TimeRange[] = [];

  for (const meeting of meetings.toSorted((a, b) => a.start - b.start)) {
    const current = blocks.at(-1);
    if (current && meeting.start <= current.end) {
      current.end = Math.max(current.end, meeting.end);
    } else {
      blocks.push({ ...meeting });
    }
  }
  return blocks;
}
