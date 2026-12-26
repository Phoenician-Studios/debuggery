import { difficultyColors } from '../difficulty/difficulty.ts';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import { ShareBar } from '../progress/ShareBar.tsx';
import type { FinishedKind } from './finishedRecord.ts';

/** One kind of thing to do: how many are done, how that splits by difficulty and where it's saved. */
export function FinishedCard({ kind }: { kind: FinishedKind }) {
  const { title, href, icon, plural, doneWord, done, total, shares, isInAccount } = kind;
  return (
    <li className="finished-card" data-kind={doneWord === 'read' ? 'reading' : 'practice'}>
      <h3>
        <SectionIcon section={icon} />
        <a href={href}>{title}</a>
      </h3>
      <p className="finished-card__count">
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
      {shares.length > 1 && (
        <ul className="finished-card__key">
          {shares.map(({ name, difficulty, done: doneHere, total: totalHere }) => (
            <li key={name} style={difficulty && { '--star': difficultyColors[difficulty] }}>
              {done === 0
                ? `${totalHere} ${name.toLowerCase()}`
                : `${name} ${doneHere} of ${totalHere}`}
            </li>
          ))}
        </ul>
      )}
      {!isInAccount && <p className="finished-card__note">Saved in this browser only</p>}
    </li>
  );
}
