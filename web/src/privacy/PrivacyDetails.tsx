import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { storedData } from '../../../shared/storedData.ts';
import { privacyHref, supportHref } from '../addresses/hrefs.ts';

/** Everything the site collects or keeps. Whatever the summary above it leaves out has to be here. */
export function PrivacyDetails() {
  return (
    <>
      <h2>Without an account</h2>
      <p>
        Your scores, solved problems, code, notes, lab runs, interview plan and answers, and the
        lessons you’ve read stay in your browser. We don’t set any cookies.
      </p>

      <h2>What we count</h2>
      <p>
        Cloudflare Web Analytics counts visits. Its script tells Cloudflare the address you opened,
        the site you came from, how long the page took to load, and your country, browser, operating
        system and type of device. It doesn’t use cookies, and we only see totals. If you block it,
        everything here still works.
      </p>
      <p>
        We count how many accounts there are, how many were used in the last week and month, and how
        many people signed up each day. We only look at the totals.
      </p>
      <p>
        We count how many times each bug, incident, code review, problem and lab is started and
        solved each day.
      </p>
      {collectsCrashes && (
        <p>
          If the site breaks in your browser, we count the error, where in our code it happened, the
          page you were on, the version of the site and the day. We don’t keep anything you typed, a
          cookie, an id or your IP address with it. We delete these counts after 90 days.
        </p>
      )}
      <p>
        To stop floods, Cloudflare counts how many messages and counts come from your IP address in
        a minute. We don’t store the address.
      </p>

      <h2>If you sign in with GitHub or Google</h2>
      <p>We keep this in our database:</p>
      <dl className="privacy__data">
        {storedData.map(({ what, why }) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>{why}</dd>
          </div>
        ))}
      </dl>
      <p>
        We only ask GitHub for your public profile, and Google for your basic one. If Google doesn’t
        give us a first name, we keep the name it does give. We don’t store that account’s email
        address, your photo, your IP address, any code, notes or answers you write or which lessons
        you’ve read.
      </p>
      <p>
        One cookie keeps you signed in for up to 30 days after you last played. Another lasts up to
        ten minutes while you’re signing in, and remembers which page to bring you back to. Neither
        is used to track you.
      </p>
      <p>We delete your account when you ask, or after two years without playing.</p>

      <h2>Feedback</h2>
      <p>
        We keep what you write in the feedback form, whether it’s a problem or an idea, when you
        sent it, the page you were on unless you take it off, and whether we’ve dealt with it, for
        90 days. Claude, an AI assistant from Anthropic, helps us read it, and we may copy it to our
        task list in Jira, which Atlassian runs, where it can stay longer.
      </p>

      <h2>Support tickets</h2>
      <p>
        When you send a support ticket, we keep your email address, what you write, when you sent
        it, the page you were on unless you take it off, the ticket’s number and whether it’s been
        answered. We delete all of it 90 days after the last message.
      </p>
      <p>
        We only use the address to answer you. Only the people who run Debuggery read support
        tickets, and we don’t copy them anywhere else. We don’t save whether you were signed in.
      </p>

      <h2>Who else sees it</h2>
      <p>
        We don’t sell or share your account, your progress or your support tickets. Cloudflare runs
        the site and the database for us, so your requests pass through its servers, and GitHub or
        Google knows that you signed in here. Our own logs say which part of the site was used and
        whether it worked, but not by whom.
      </p>
      <p>
        Deleted data stays in the database’s backups for up to seven days. After that it’s gone.
      </p>

      <h2>Questions</h2>
      <p>
        <a href={supportHref(privacyHref)}>Send us a support ticket</a>. You don’t need an account
        for that.
      </p>
    </>
  );
}
