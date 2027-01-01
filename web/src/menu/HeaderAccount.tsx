import { useRef } from 'react';
import { Avatar } from '../account/Avatar.tsx';
import { FocusedStatus } from '../account/FocusedStatus.tsx';
import { nameOf } from '../account/session.ts';
import { SignInButton } from '../account/SignInButton.tsx';
import { signOutOutcome, useAccountRequest } from '../account/useAccountRequest.ts';
import type { Account } from '../account/useAccount.ts';
import { continueHref, profileHref, progressHref, settingsHref } from '../addresses/hrefs.ts';

const menuId = 'account-menu';

interface HeaderAccountProps {
  account: Pick<Account, 'session' | 'signOut'>;
}

/** The way to sign in, or who is signed in with a menu to sign out. */
export function HeaderAccount({ account }: HeaderAccountProps) {
  const { session, signOut } = account;
  const { isRunning, message, run, clearMessage } = useAccountRequest();
  const menuRef = useRef<HTMLDivElement>(null);
  const player = session?.player;

  function closeMenu() {
    menuRef.current?.hidePopover();
  }

  if (!player) {
    return (
      <>
        <FocusedStatus message={message} className="site-header__message" />
        <SignInButton className="site-header__sign-in">Sign in</SignInButton>
      </>
    );
  }
  return (
    <>
      <button type="button" className="site-header__account" popoverTarget={menuId}>
        <Avatar id={player.avatar} />
        <span className="visually-hidden">Signed in as</span>{' '}
        <span className="site-header__player" title={nameOf(player)}>
          {nameOf(player)}
        </span>
        <svg className="site-header__arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <div
        ref={menuRef}
        id={menuId}
        className="site-header__menu"
        popover="auto"
        onToggle={({ newState }) => newState === 'closed' && clearMessage()}
      >
        <FocusedStatus message={message} className="site-header__message" />
        <a href={continueHref} onClick={closeMenu}>
          Continue
        </a>
        <a href={profileHref} onClick={closeMenu}>
          Profile
        </a>
        <a href={progressHref} onClick={closeMenu}>
          Progress
        </a>
        <a href={settingsHref} onClick={closeMenu}>
          Settings
        </a>
        <hr />
        <button
          type="button"
          disabled={isRunning}
          onClick={() => void run(signOut, signOutOutcome)}
        >
          Sign out
        </button>
      </div>
    </>
  );
}
