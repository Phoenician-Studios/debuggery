import { AccountPanel } from '../account/AccountPanel.tsx';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { overviewOf, type Activity } from './activities.ts';
import { SkillList } from './SkillList.tsx';
import { skillProgressOf } from './skillProgress.ts';
import '../practice/practice.css';
import './progress.css';

interface ProgressScreenProps {
  store: KeyValueStore;
  account: Pick<Account, 'session' | 'saveStatus' | 'signOut'>;
}

/** What the player has solved and read, what they left half done and what comes next. */
export default function ProgressScreen({ store, account }: ProgressScreenProps) {
  const headingRef = usePageHeading();
  const { unfinished, practice, reading } = overviewOf(store);
  const hasStarted = [...practice, reading].some(({ parts }) => parts.some(({ isDone }) => isDone));
  return (
    <div className="practice-list practice-list--wide">
      <h1 ref={headingRef} tabIndex={-1}>
        Progress
      </h1>
      <p>
        {hasStarted || unfinished.length > 0
          ? 'Every filled circle is something you’ve finished.'
          : 'Nothing finished yet. Each thing you solve or read shows up here.'}{' '}
        {account.session?.player
          ? 'Your account keeps your scores and solved problems. Labs, lessons and anything half done stay in this browser.'
          : 'It’s saved in this browser.'}
      </p>
      <AccountPanel account={account} />
      {unfinished.length > 0 && (
        <section aria-labelledby="unfinished-heading">
          <h2 id="unfinished-heading">Left half done</h2>
          <ul className="progress__unfinished">
            {unfinished.map(({ title, href }) => (
              <li key={href}>
                <a href={href}>{title}</a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="practice-heading">
        <h2 id="practice-heading">Practice</h2>
        <ul className="progress">
          {practice.map((activity) => (
            <ActivityRow key={activity.href} activity={activity} done="solved" />
          ))}
        </ul>
      </section>
      <section aria-labelledby="reading-heading">
        <h2 id="reading-heading">Reading</h2>
        <ul className="progress">
          <ActivityRow activity={reading} done="read" />
        </ul>
      </section>
      <SkillList skills={skillProgressOf(store)} />
    </div>
  );
}

function ActivityRow({ activity, done }: { activity: Activity; done: 'solved' | 'read' }) {
  const { title, href, parts, next } = activity;
  const doneCount = parts.filter(({ isDone }) => isDone).length;
  return (
    <li className="progress__row">
      <h3>
        <a href={href}>{title}</a>
      </h3>
      <p className="progress__count">
        {doneCount} of {parts.length} {done}
      </p>
      <div className="progress__lights" aria-hidden="true">
        {parts.map(({ id, difficulty, isDone }) => (
          <span
            key={id}
            data-done={isDone}
            style={difficulty && { color: difficultyColors[difficulty] }}
          />
        ))}
      </div>
      <p className="progress__next">
        {next ? (
          <>
            {doneCount === 0 ? 'Start with' : 'Next'}: <a href={next.href}>{next.title}</a>
          </>
        ) : (
          'All done.'
        )}
      </p>
    </li>
  );
}
