import { difficultyColors } from '../difficulty/difficulty.ts';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import { ShareBar } from '../progress/ShareBar.tsx';
import type { SolvedKind } from './solvedRecord.ts';

/** One kind of thing to solve: how many are done, and how that splits by difficulty. */
export function SolvedCard({ kind }: { kind: SolvedKind }) {
  const { title, href, icon, plural, doneWord, done, total, shares } = kind;
  return (
    <li className="solved-card">
      <h3>
        <SectionIcon section={icon} />
        <a href={href}>{title}</a>
      </h3>
      <p className="solved-card__count">
        {done === 0 ? (
          <>
            <b>{total}</b> {plural}
          </>
        ) : (
          <>
            <b>{done}</b> of {total} {doneWord}
          </>
        )}
      </p>
      <ShareBar shares={shares} isDecoration />
      <ul className="solved-card__key">
        {shares.map(({ name, difficulty, done: doneHere, total: totalHere }) => (
          <li key={name} style={difficulty && { '--star': difficultyColors[difficulty] }}>
            {done === 0
              ? `${totalHere} ${name.toLowerCase()}`
              : `${name} ${doneHere} of ${totalHere}`}
          </li>
        ))}
      </ul>
    </li>
  );
}
