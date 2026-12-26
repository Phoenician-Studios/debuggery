import { providerNames } from '../../../shared/signIn.ts';
import { privacyHref, progressHref, universeHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import {
  deleteOutcome,
  saveProfileOutcome,
  signOutEverywhereOutcome,
} from './accountPageOutcomes.ts';
import { Avatar } from './Avatar.tsx';
import { DeleteAccount } from './DeleteAccount.tsx';
import { FocusedStatus } from './FocusedStatus.tsx';
import { NameAndAvatarForm } from './NameAndAvatarForm.tsx';
import { saveStatusText } from './saveStatusText.ts';
import { nameOf, type Player, type Session } from './session.ts';
import { SignInButton } from './SignInButton.tsx';
import { signOutOutcome, useAccountRequest } from './useAccountRequest.ts';
import './account.css';

const monthAndYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

interface AccountScreenProps {
  account: Pick<
    Account,
    'session' | 'saveStatus' | 'saveProfile' | 'signOut' | 'signOutEverywhere' | 'deleteAccount'
  >;
}

/** Who is signed in, what their account keeps, and the ways to leave it. */
export default function AccountScreen({ account }: AccountScreenProps) {
  const headingRef = usePageHeading();
  const { isRunning, message, run } = useAccountRequest();
  const { session, saveStatus, saveProfile, signOut, signOutEverywhere, deleteAccount } = account;
  const player = session?.player;

  return (
    <div className="account-page">
      <h1 ref={headingRef} tabIndex={-1}>
        Account
      </h1>
      <FocusedStatus message={message} className="account-page__message" />
      {player ? (
        <>
          <PlayerCard
            player={player}
            isDisabled={isRunning}
            onSignOut={() => void run(signOut, signOutOutcome)}
          />
          <NameAndAvatarForm
            player={player}
            isDisabled={isRunning}
            onSave={(profile) => void run(() => saveProfile(profile), saveProfileOutcome)}
          />
          <h2>Your progress</h2>
          <p>
            {saveStatusText[saveStatus]} <a href={progressHref}>See your progress</a>
          </p>
          <dl className="account-page__kept">
            <dt>In your account</dt>
            <dd>
              Your best score for each bug, incident and code review, the galaxies you’ve opened and
              the problems you’ve solved.
            </dd>
            <dt>Only in this browser</dt>
            <dd>
              Labs, the lessons you’ve read, your interview answers and plan, and the code and notes
              you write.
            </dd>
          </dl>
          <p>
            <a href={privacyHref}>What we store about you</a>
          </p>
        </>
      ) : (
        <SignedOut session={session} />
      )}
      <h2>On a shared computer</h2>
      <p>
        {player
          ? 'Your progress stays in this browser after you sign out, and the next person who signs in here gets it added to their account.'
          : 'The next person who signs in here gets the progress in this browser added to their account.'}{' '}
        To clear it, {player && 'sign out first, then '}open <a href={universeHref}>Bug Hunt</a> and
        choose “Reset my progress” at the end of the list.
        {player && ' A reset while you’re signed in clears your account too.'}
      </p>
      {player && (
        <>
          <p>
            If you’re still signed in on another computer, you can sign out of every browser from
            here, this one too. The progress in those browsers stays there.
          </p>
          <button
            type="button"
            className="button button--quiet"
            disabled={isRunning}
            onClick={() => void run(signOutEverywhere, signOutEverywhereOutcome)}
          >
            Sign out everywhere
          </button>
          <DeleteAccount
            isDisabled={isRunning}
            onDelete={() => void run(deleteAccount, deleteOutcome)}
          />
        </>
      )}
    </div>
  );
}

interface PlayerCardProps {
  player: Player;
  isDisabled: boolean;
  onSignOut: () => void;
}

function PlayerCard({ player, isDisabled, onSignOut }: PlayerCardProps) {
  const { username, chosenName, avatar, provider, signedUpAt } = player;
  return (
    <div className="account-page__player">
      <Avatar id={avatar} />
      <p>
        <span className="visually-hidden">Signed in as </span>
        <strong>{nameOf(player)}</strong>
        <span>
          Signed in with {providerNames[provider]}
          {chosenName !== null && ` as ${username}`}. Joined in{' '}
          {monthAndYear.format(new Date(signedUpAt))}.
        </span>
      </p>
      <button
        type="button"
        className="button button--quiet"
        disabled={isDisabled}
        onClick={onSignOut}
      >
        Sign out
      </button>
    </div>
  );
}

function SignedOut({ session }: { session: Session | null | undefined }) {
  if (!session) {
    return (
      <p>
        Looking up your account… If this takes long, check your connection. Your progress is safe in
        this browser.
      </p>
    );
  }
  if (session.signInWith.length === 0) {
    return <p>Nobody can sign in on this site. Your progress is saved in this browser.</p>;
  }
  return (
    <>
      <p>
        An account saves your progress, so you can play on any device. You can play everything
        without one. <a href={privacyHref}>What we store</a>
      </p>
      <SignInButton className="button">Sign in</SignInButton>
    </>
  );
}
