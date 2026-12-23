import { seatCount } from './evening.ts';
import { count } from './words.ts';

const seatsPerDot = 10;

export type SeatState = 'sold' | 'held' | 'free';

interface HallProps {
  sold: number;
  held: number;
  /** Whether to say how many seats each color stands for. */
  hasKey: boolean;
}

/** The hall filling up from the front, which is where people pick first. */
export function Hall({ sold, held, hasKey }: HallProps) {
  const seats: Record<SeatState, number> = { sold, held, free: seatCount - sold - held };
  return (
    <>
      <span className="hall" aria-hidden="true">
        {hallDots(sold, held).map((state, dot) => (
          <span key={dot} data-seat={state} />
        ))}
      </span>
      {hasKey && (
        <p className="system__state hall-key">
          {(['sold', 'held', 'free'] as const).map((state, i) => (
            <span key={state}>
              <i data-seat={state} aria-hidden="true" />
              {count(seats[state])} {state}
              {i < 2 && <span className="visually-hidden">, </span>}
            </span>
          ))}
        </p>
      )}
    </>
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
