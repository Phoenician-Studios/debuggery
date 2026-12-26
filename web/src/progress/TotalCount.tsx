import { difficultyColors } from '../difficulty/difficulty.ts';
import { ShareBar } from './ShareBar.tsx';
import type { Count, Share } from './shares.ts';

interface TotalCountProps {
  kind: 'practice' | 'reading';
  count: Count;
  /** What a finished one is called, as in "27 of 88 solved". */
  done: string;
  shares: readonly Share[];
}

/** One large number for how much of everything is done, and how that splits by difficulty. */
export function TotalCount({ kind, count, done, shares }: TotalCountProps) {
  return (
    <div className="progress-total" data-kind={kind}>
      <p className="progress-total__count">
        <b>{count.done}</b> of {count.total} <strong>{done}</strong>
      </p>
      <ShareBar shares={shares} isDecoration />
      {shares.length > 1 && (
        <ul className="progress-total__key">
          {shares.map((share) => (
            <li
              key={share.name}
              style={share.difficulty && { '--star': difficultyColors[share.difficulty] }}
            >
              {count.done === 0
                ? `${share.total} ${share.name.toLowerCase()}`
                : `${share.name} ${share.done} of ${share.total}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
