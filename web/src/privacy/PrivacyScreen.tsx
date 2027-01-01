import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { homeHref, settingsHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { PrivacyDetails } from './PrivacyDetails.tsx';
import './privacy.css';

/** What Debuggery keeps, in a few sentences, and the details for whoever wants them. */
export default function PrivacyScreen() {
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
        You can read the lessons without an account. To play, you need one, and your scores are
        saved to it. Your code and notes stay in your browser.
      </p>
      <p>
        {collectsCrashes
          ? 'We count visits, accounts, plays and crashes.'
          : 'We count visits, accounts and plays.'}{' '}
        The counts don’t say who you are.
      </p>
      <p>
        When you sign in with GitHub or Google, we keep the id of that account, your username or
        first name there, any name and avatar you choose here, and your progress. You can delete it
        all in <a href={settingsHref}>Settings</a>.
      </p>
      <p>
        For 90 days we also keep what you start and solve with your account, when, and any requests
        we refused, so that we can act when somebody misuses the site.
      </p>
      <p>
        If somebody does misuse it, we can limit or block the account. We remember that for a year
        after the account is deleted, under a code that lets us recognize it only when it signs in
        again.
      </p>
      <p>Feedback is anonymous.</p>
      <p>We don’t sell anything about you.</p>
      <p className="privacy__changed">
        Changed on January 1, 2027. Before then, playing didn’t take an account, we didn’t keep what
        an account starts and solves, and we couldn’t limit or block one.
      </p>

      <details className="privacy__details">
        <summary>All the details</summary>
        <PrivacyDetails />
      </details>
    </article>
  );
}
