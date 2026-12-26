import { useRef } from 'react';
import { FocusedStatus } from '../account/FocusedStatus.tsx';
import { signOutOutcome, useAccountRequest } from '../account/useAccountRequest.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { HeaderSignIn } from './HeaderSignIn.tsx';
import { accountHref, progressHref } from './places.ts';

const menuId = 'account-menu';

interface HeaderAccountProps {
  address: string;
  account: Pick<Account, 'session' | 'signOut'>;
  /** Something to solve is open. */
  isWorkspace: boolean;
}

/** The way to sign in, or who is signed in with a menu to sign out. */
export function HeaderAccount({ address, account, isWorkspace }: HeaderAccountProps) {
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
        <HeaderSignIn
          address={address}
          signInWith={session?.signInWith ?? []}
          isWorkspace={isWorkspace}
        />
      </>
    );
  }
  return (
    <>
      <button type="button" className="site-header__account" popoverTarget={menuId}>
        <span className="visually-hidden">Signed in as</span>{' '}
        <span className="site-header__player" title={player.username}>
          {player.username}
        </span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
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
        <a href={progressHref} onClick={closeMenu}>
          Progress
        </a>
        <a href={accountHref} onClick={closeMenu}>
          Account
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
