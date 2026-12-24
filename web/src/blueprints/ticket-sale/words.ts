import { seatCount } from './evening.ts';

const doorsOpenAt = 19 * 3600;
const seatsInRow = 50;

/** `19:06:12`, from seconds after the doors open at seven. */
export function clockTime(seconds: number): string {
  const time = doorsOpenAt + Math.floor(seconds);
  return [time / 3600, (time / 60) % 60, time % 60]
    .map((part) => String(Math.floor(part)).padStart(2, '0'))
    .join(':');
}

/** `row 3, seat 14`. Seat 0 is the first seat of the front row. */
export function seatName(seat: number): string {
  return `row ${Math.floor(seat / seatsInRow) + 1}, seat ${(seat % seatsInRow) + 1}`;
}

/** `3-14`, for logs and tables. */
export function seatCode(seat: number): string {
  return `${Math.floor(seat / seatsInRow) + 1}-${(seat % seatsInRow) + 1}`;
}

const wholeNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function count(value: number): string {
  return wholeNumber.format(value);
}

/**
 * Small shares keep a decimal and round up, so one just over a limit never reads as the limit
 * itself, and one that isn't zero never reads as zero.
 */
export function percent(share: number): string {
  if (share > 0 && share < 0.01) return 'under 1%';
  if (share < 0.1) return `${Math.ceil(Number((share * 1000).toFixed(6))) / 10}%`;
  return `${Math.round(share * 100)}%`;
}

/** `0.09 s` and `3.4 s`: two digits are as many as anyone compares. */
export function seconds(value: number): string {
  return `${Number(value.toFixed(value < 1 ? 2 : 1))} s`;
}

export const hallSize = count(seatCount);
