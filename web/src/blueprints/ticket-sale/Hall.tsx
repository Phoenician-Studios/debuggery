import { count } from '../lab/format.ts';
import { seatCount } from './evening.ts';

const seatsPerDot = 10;

export type SeatState = 'sold' | 'held' | 'free';

interface HallProps {
  sold: number;
  held: number;
}

/** The hall filling up from the front, which is where people pick first. */
export function Hall({ sold, held }: HallProps) {
  return (
    <span className="hall" aria-hidden="true">
      {hallDots(sold, held).map((state, dot) => (
        <span key={dot} data-seat={state} />
      ))}
    </span>
  );
}

/** How many seats each color in the hall stands for. */
export function HallKey({ sold, held }: HallProps) {
  const seats: Record<SeatState, number> = { sold, held, free: seatCount - sold - held };
  return (
    <p className="hall-key">
      {(['sold', 'held', 'free'] as const).map((state, i) => (
        <span key={state}>
          <i data-seat={state} aria-hidden="true" />
          {count(seats[state])} {state}
          {i < 2 && <span className="visually-hidden">, </span>}
        </span>
      ))}
    </p>
  );
}

/** One dot for every ten seats, sold ones first. */
export function hallDots(sold: number, held: number): SeatState[] {
  return Array.from({ length: seatCount / seatsPerDot }, (_, dot) => {
    const seat = dot * seatsPerDot;
    if (seat < sold) return 'sold';
    return seat < sold + held ? 'held' : 'free';
  });
}
