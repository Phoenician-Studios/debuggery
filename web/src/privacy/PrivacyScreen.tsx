import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { accountHref, homeHref } from '../addresses/hrefs.ts';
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
      <p>You can play without an account. Your scores, code and notes then stay in your browser.</p>
      <p>
        {collectsCrashes
          ? 'We count visits, accounts, plays and crashes.'
          : 'We count visits, accounts and plays.'}{' '}
        The counts don’t say who you are.
      </p>
      <p>
        If you sign in with GitHub or Google, we keep the id of that account, your username or first
        name there, any name and avatar you choose here, and your progress. You can delete it all on{' '}
        <a href={accountHref}>your account page</a>.
      </p>
      <p>
        Feedback is anonymous. A support ticket isn’t, because it has the email address we answer
        at. We delete it 90 days after the last message.
      </p>
      <p>We don’t sell anything about you.</p>

      <details className="privacy__details">
        <summary>All the details</summary>
        <PrivacyDetails />
      </details>
    </article>
  );
}
