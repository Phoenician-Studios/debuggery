import { AccountPanel } from '../account/AccountPanel.tsx';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { overviewOf } from './activities.ts';
import { SkillList } from './SkillList.tsx';
import { skillProgressOf } from './skillProgress.ts';
import { TotalCount } from './TotalCount.tsx';
import { UpNextRow } from './UpNextRow.tsx';
import './progress.css';

interface ProgressScreenProps {
  store: ClearableStore;
  account: Pick<Account, 'session' | 'saveStatus'>;
}

/** How far the player is, beside what they left half done and what comes next. */
export default function ProgressScreen({ store, account }: ProgressScreenProps) {
  const headingRef = usePageHeading();
  const { practice, reading, totals } = overviewOf(store);
  const hasHalfDone = practice.some(({ halfDone }) => halfDone.length > 0);
  const isNew = totals.practice.done + totals.reading.done === 0 && !hasHalfDone;
  return (
    <div className="progress-page">
      <div className="progress-side">
        <div>
          <h1 ref={headingRef} tabIndex={-1}>
            Progress
          </h1>
          <div className="progress-saved">
            {!account.session?.player && <p>It’s saved in this browser.</p>}
            <AccountPanel account={account} />
          </div>
        </div>
        <TotalCount
          kind="practice"
          count={totals.practice}
          done="solved"
          shares={totals.practice.shares}
        />
        <TotalCount kind="reading" count={totals.reading} done="read" shares={reading.shares} />
      </div>
      <div className="progress-main">
        <section aria-labelledby="practice-heading">
          <h2 id="practice-heading">Practice</h2>
          <ol className="up-next">
            {practice.map((activity, index) => (
              <UpNextRow
                key={activity.href}
                activity={activity}
                isStart={isNew && index === 0}
                isFirstToDo={index === 0}
              />
            ))}
          </ol>
        </section>
        <section aria-labelledby="reading-heading" data-kind="reading">
          <h2 id="reading-heading">Reading</h2>
          <ol className="up-next">
            <UpNextRow activity={reading} />
          </ol>
        </section>
        <SkillList skills={skillProgressOf(store)} />
        {account.session?.player && (
          <p className="progress-kept">
            Your account keeps your scores and solved problems. Labs, lessons and anything half done
            stay in this browser.
          </p>
        )}
      </div>
    </div>
  );
}
