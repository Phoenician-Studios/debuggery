import { difficultyColors } from '../difficulty/difficulty.ts';
import type { Share } from './shares.ts';
import './share-bar.css';

interface ShareBarProps {
  shares: readonly Share[];
  /** For a bar that sits beside the same counts in words. */
  isDecoration?: boolean;
}

/** One bar for a whole: each share is as wide as its part of it, and filled as far as it's done. */
export function ShareBar({ shares, isDecoration = false }: ShareBarProps) {
  const inWords = shares.map(({ name, done, total }) => `${name} ${done} of ${total}`).join(', ');
  return (
    <span
      className="share-bar"
      {...(isDecoration ? { 'aria-hidden': true } : { role: 'img', 'aria-label': inWords })}
    >
      {shares.map(({ name, difficulty, done, total }) => (
        <span
          key={name}
          style={{ flexGrow: total, ...(difficulty && { '--star': difficultyColors[difficulty] }) }}
        >
          <span style={{ width: `${(done / total) * 100}%` }} />
        </span>
      ))}
    </span>
  );
}
