import { clockTime as clockFrom, count } from '../lab/format.ts';
import { seatCount } from './evening.ts';

const doorsOpenAt = 19;
const seatsInRow = 50;

/** `19:06:12`, from seconds after the doors open at seven. */
export function clockTime(seconds: number): string {
  return clockFrom(doorsOpenAt, seconds);
}

/** `row 3, seat 14`. Seat 0 is the first seat of the front row. */
export function seatName(seat: number): string {
  return `row ${Math.floor(seat / seatsInRow) + 1}, seat ${(seat % seatsInRow) + 1}`;
}

/** `3-14`, for logs and tables. */
export function seatCode(seat: number): string {
  return `${Math.floor(seat / seatsInRow) + 1}-${(seat % seatsInRow) + 1}`;
}

export const hallSize = count(seatCount);
