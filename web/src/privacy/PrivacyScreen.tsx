import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { storedData, storedFeedback } from '../../../shared/storedData.ts';
import { homeHref } from '../bug-hunt/useHashRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';
import { DeleteAccount } from './DeleteAccount.tsx';
import './privacy.css';

/** What Debuggery stores about a player, and the way to delete it. */
export function PrivacyScreen({ account }: { account: Account }) {
  const headingRef = usePageHeading();
  return (
    <article className="privacy">
      <a className="back-link" href={homeHref}>
        ← Home
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Privacy
      </h1>
      <p>
        You can play without signing in. Your scores, solved problems, code, notes, lab runs,
        interview plan and answers, and the lessons you’ve read then stay in your browser, and we
        don’t set any cookies.
      </p>

      <h2>Counting visits</h2>
      <p>
        Whether or not you sign in, we use Cloudflare Web Analytics to see how many people visit and
        how fast the site loads. Its script tells Cloudflare the address you opened, the site you
        came from, how long the page took to load, and your country, browser, operating system and
        type of device. It doesn’t use cookies, and Cloudflare says it doesn’t follow individual
        visitors. We only see totals. If you block the script, everything here still works.
      </p>
      <p>
        We also count how many times each bug, incident, problem and lab is started and solved each
        day, and we keep those totals without anything that says who played.
      </p>

      {collectsCrashes && (
        <>
          <h2>Counting crashes</h2>
          <p>
            If the site breaks in your browser, it tells us the error, where in our code it
            happened, the page you were on and the version of the site. We count how often each one
            happens in a day. The report doesn’t say who you are or include anything you typed, and
            we don’t keep a cookie, an id or your IP address with it. We delete these counts after
            90 days.
          </p>
        </>
      )}

      <h2>If you sign in with GitHub</h2>
      <p>We keep this in our database, so your progress follows you between devices:</p>
      <StoredList items={storedData} />
      <p>
        We only ask GitHub for your public profile. We don’t store your email address, your photo,
        your IP address, any code, notes or answers you write or which lessons you’ve read.
      </p>
      <p>
        One cookie keeps you signed in, and another lasts up to ten minutes while you’re signing in.
        Neither is used to track you.
      </p>

      <h2>If you send feedback</h2>
      <p>You don’t have to sign in, and we don’t save who sent it. We keep this:</p>
      <StoredList items={storedFeedback} />
      <p>
        We read it with the help of Claude, an AI assistant from Anthropic. If there’s something to
        fix or build, we may copy what you wrote to our list of work in Jira, which Atlassian runs.
      </p>

      <h2>Who else sees it</h2>
      <p>
        We don’t sell or share your account or your progress. Cloudflare runs the site and the
        database for us, so your requests pass through its servers, and GitHub knows that you signed
        in here. Our own logs say which part of the site was used and whether it worked, but not by
        whom.
      </p>
      <p>
        To stop floods, Cloudflare counts how many messages and counts come from your IP address in
        a minute. We don’t store the address.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>You’re signed out 30 days after you last played.</li>
        <li>Your account is deleted when you delete it, or after two years without playing.</li>
        <li>
          Feedback is deleted from our database 90 days after you send it. Anything we copied to
          Jira stays there until we delete it.
        </li>
        <li>
          Deleted data stays in the database’s backups for up to seven days. After that it’s gone.
        </li>
      </ul>

      <h2>Delete your account</h2>
      <DeleteAccount session={account.session} onDelete={account.deleteAccount} />

      <h2>Questions</h2>
      <p>
        Ask in{' '}
        <a href="https://github.com/Phoenician-Studios/debuggery/issues">an issue on GitHub</a> if
        you’d like an answer. Issues are public, so leave out anything private. You can also{' '}
        <a href={feedbackHref()}>send feedback</a>, but we can’t write back to you there.
      </p>
    </article>
  );
}

function StoredList({ items }: { items: readonly { what: string; why: string }[] }) {
  return (
    <dl className="privacy__data">
      {items.map(({ what, why }) => (
        <div key={what}>
          <dt>{what}</dt>
          <dd>{why}</dd>
        </div>
      ))}
    </dl>
  );
}
