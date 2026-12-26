import type { Session } from '../account/session.ts';
import { SignInButton } from '../account/SignInButton.tsx';
import { privacyHref, progressHref } from '../addresses/hrefs.ts';

/** What an account is for, and the way to get one. Null is a session that's still being looked up. */
export function SignedOutProfile({ session }: { session: Session | null }) {
  if (!session) {
    return (
      <p>
        Looking up your account… If this takes long, check your connection. Your progress is safe in
        this browser.
      </p>
    );
  }
  if (session.signInWith.length === 0) {
    return (
      <p>
        Nobody can sign in on this site. Your progress is saved in this browser.{' '}
        <a href={progressHref}>See your progress</a>
      </p>
    );
  }
  return (
    <>
      <p>You can play everything without an account. With one, you get:</p>
      <ul className="profile-reasons">
        <li>
          <strong>Your progress on any device.</strong> What you’ve already solved in this browser
          is added when you sign in.
        </li>
        <li>
          <strong>A profile.</strong> It counts the bugs, incidents, code reviews and problems
          you’ve solved on any device.
        </li>
        <li>
          <strong>A name and an avatar.</strong> Only you can see them.
        </li>
      </ul>
      <div className="profile-actions">
        <SignInButton className="button">Sign in</SignInButton>
        <a href={progressHref}>See your progress in this browser</a>
        <a href={privacyHref}>What we store</a>
      </div>
    </>
  );
}
