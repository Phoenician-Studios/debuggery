import { collectsCrashes } from '../../../shared/crashSwitch.ts';
import { homeHref } from '../bug-hunt/useHashRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { DeleteAccount } from './DeleteAccount.tsx';
import { PrivacyDetails } from './PrivacyDetails.tsx';
import './privacy.css';

/** What Debuggery keeps, in a few sentences, the way to delete it, and the details for whoever wants them. */
export default function PrivacyScreen({ account }: { account: Account }) {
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
        {collectsCrashes ? 'We count visits, plays and crashes.' : 'We count visits and plays.'} The
        counts don’t say who you are.
      </p>
      <p>
        If you sign in with GitHub or Google, we keep your GitHub username or your first name, the
        id of that account and your progress. You can delete your account on this page.
      </p>
      <p>Feedback is anonymous.</p>
      <p>We don’t sell anything about you.</p>

      <h2>Delete your account</h2>
      <DeleteAccount session={account.session} onDelete={account.deleteAccount} />

      <details className="privacy__details">
        <summary>All the details</summary>
        <PrivacyDetails />
      </details>
    </article>
  );
}
