import { Fragment } from 'react';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import type { Activity } from './activities.ts';
import { ShareBar } from './ShareBar.tsx';
import { countOf } from './shares.ts';

/** How many half-done things one row names. The rest are counted, and are on the activity's page. */
const halfDoneNamed = 3;

interface UpNextRowProps {
  activity: Activity;
  /** The one row a newcomer is sent to. */
  isStart?: boolean;
  /** The row to act on first. Its button is the only cream one on the page. */
  isFirstToDo?: boolean;
}

/** One activity: what was left half done in it, or else what comes next, and how far it is. */
export function UpNextRow({ activity, isStart = false, isFirstToDo = false }: UpNextRowProps) {
  const { title, href, icon, done, plural, parts, shares, halfDone, next } = activity;
  const [leftOff, ...othersLeftOff] = halfDone;
  const item = leftOff ?? next;
  const named = othersLeftOff.slice(0, halfDoneNamed - 1);
  const unnamed = othersLeftOff.length - named.length;
  const { done: doneCount, total } = countOf(parts);
  const state = stateOf(leftOff !== undefined, isStart);

  return (
    <li className="up-next__row" data-first={isFirstToDo || undefined}>
      <p className="up-next__kind">
        <SectionIcon section={icon} />
        <a href={href}>{title}</a>
      </p>
      <div className="up-next__item">
        {state && <p className="up-next__state">{state}</p>}
        {item ? <h3>{item.title}</h3> : <p className="up-next__done">All done.</p>}
        {named.length > 0 && (
          <p className="up-next__also">
            Also half done:{' '}
            {named.map((link, index) => (
              <Fragment key={link.href}>
                {index > 0 && ', '}
                <a href={link.href}>{link.title}</a>
              </Fragment>
            ))}
            {unnamed > 0 && ` and ${unnamed} more`}
          </p>
        )}
      </div>
      {total > 0 && (
        <p className="up-next__count">
          {doneCount === 0 ? `${total} ${plural}` : `${doneCount} of ${total} ${done}`}
          <ShareBar shares={shares} />
        </p>
      )}
      {item && (
        <a className="up-next__go" href={item.href}>
          {actionFor(leftOff !== undefined, doneCount)}
          <span className="visually-hidden">: {item.title}</span>
        </a>
      )}
    </li>
  );
}

function stateOf(isHalfDone: boolean, isStart: boolean): string | undefined {
  if (isHalfDone) return 'Half done';
  return isStart ? 'Start here' : undefined;
}

function actionFor(isHalfDone: boolean, doneCount: number): string {
  if (isHalfDone) return 'Continue';
  return doneCount === 0 ? 'Start' : 'Open';
}
