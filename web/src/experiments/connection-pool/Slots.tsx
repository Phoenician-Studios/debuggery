import type { PoolReport } from './connectionPool.ts';
import { slotsFor, type Slot } from './slots.ts';

const names: readonly { slot: Slot; name: string }[] = [
  { slot: 'querying', name: 'running a query' },
  { slot: 'held', name: 'held during the call' },
  { slot: 'free', name: 'free' },
];

/** Every connection of the pool, and how many requests wait for one. */
export function Slots({ poolSize, report }: { poolSize: number; report: PoolReport }) {
  const slots = slotsFor(poolSize, report);
  return (
    <figure className="slots">
      <figcaption>
        At the end of the minute
        <strong>{Math.round(report.waiting)} requests waiting for a connection</strong>
      </figcaption>
      <ul className="slots__key">
        {names.map(({ slot, name }) => (
          <li key={slot} data-slot={slot}>
            {slots.filter((one) => one === slot).length} {name}
          </li>
        ))}
      </ul>
      <div className="slots__grid" aria-hidden="true">
        {slots.map((slot, index) => (
          <span key={index} data-slot={slot} />
        ))}
      </div>
    </figure>
  );
}
