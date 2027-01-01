import type { RefObject } from 'react';
import { providerNames } from '../../../shared/signIn.ts';
import { Avatar } from '../account/Avatar.tsx';
import { nameOf, type Player } from '../account/session.ts';

const monthAndYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

interface PlayerHeaderProps {
  player: Player;
  editRef: RefObject<HTMLButtonElement | null>;
  /** Left out while they're already changing it, or can't. */
  onEdit?: (() => void) | undefined;
}

/** Who the player is on the site, with the way to change it. */
export function PlayerHeader({ player, editRef, onEdit }: PlayerHeaderProps) {
  const { username, chosenName, avatar, provider, signedUpAt } = player;
  return (
    <div className="profile-player">
      <Avatar id={avatar} />
      <div>
        <p className="profile-player__name">{nameOf(player)}</p>
        <p>
          Joined in {monthAndYear.format(new Date(signedUpAt))}. Signed in with{' '}
          {providerNames[provider]}
          {chosenName !== null && ` as ${username}`}.
        </p>
        {onEdit && (
          <button ref={editRef} type="button" className="button button--quiet" onClick={onEdit}>
            {chosenName === null ? 'Choose a name and avatar' : 'Edit name and avatar'}
          </button>
        )}
      </div>
    </div>
  );
}
