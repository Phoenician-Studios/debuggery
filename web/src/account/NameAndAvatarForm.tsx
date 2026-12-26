import { useLayoutEffect, useRef, useState } from 'react';
import {
  avatarIds,
  avatarOrDefault,
  type AvatarId,
  maxNameLength,
  profileSchema,
  type Profile,
} from '../../../shared/profile.ts';
import { providerNames } from '../../../shared/signIn.ts';
import { Avatar } from './Avatar.tsx';
import type { Player } from './session.ts';

/** For screen readers, which can't see the pictures, and for everybody to tell them apart by. */
const avatarNames: Record<AvatarId, string> = {
  planet: 'Planet',
  rocket: 'Rocket',
  moon: 'Moon',
  astronaut: 'Astronaut',
  sun: 'Sun',
  comet: 'Comet',
  earth: 'Earth',
  satellite: 'Satellite',
  telescope: 'Telescope',
  'flying-saucer': 'Flying saucer',
  'black-hole': 'Black hole',
  asteroid: 'Asteroid',
};

interface NameAndAvatarFormProps {
  player: Player;
  /** While a request is running. What's changed then would be lost when the form closes. */
  isDisabled: boolean;
  onSave: (profile: Profile) => void;
  /** For a page that only shows the form when it's asked for. The name then takes the focus. */
  onCancel?: () => void;
}

/** What the player goes by on the site: a name of their own, and one of our avatars. */
export function NameAndAvatarForm({
  player,
  isDisabled,
  onSave,
  onCancel,
}: NameAndAvatarFormProps) {
  const [name, setName] = useState(player.chosenName ?? '');
  const [avatar, setAvatar] = useState(avatarOrDefault(player.avatar));
  const [isRefused, setIsRefused] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const isOnRequest = onCancel !== undefined;
  useLayoutEffect(() => {
    if (isOnRequest) nameRef.current?.focus();
  }, [isOnRequest]);

  function handleSave() {
    const { data: profile } = profileSchema.safeParse({ chosenName: name.trim() || null, avatar });
    setIsRefused(!profile);
    if (!profile) {
      nameRef.current?.focus();
      return;
    }
    setName(profile.chosenName ?? '');
    onSave(profile);
  }

  return (
    <form
      noValidate
      className="account-page__form"
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <h2>Your name and avatar</h2>
      <label htmlFor="chosen-name">Name</label>
      <input
        id="chosen-name"
        ref={nameRef}
        type="text"
        value={name}
        // Not disabled, which would take the focus away from somebody who pressed Enter in it.
        readOnly={isDisabled}
        autoComplete="nickname"
        aria-invalid={isRefused}
        aria-describedby={isRefused ? 'chosen-name-problem chosen-name-note' : 'chosen-name-note'}
        onChange={(event) => setName(event.target.value)}
      />
      <p id="chosen-name-problem" className="account-page__problem" role="alert">
        {isRefused && `Use up to ${maxNameLength} letters, numbers or symbols.`}
      </p>
      <p id="chosen-name-note" className="account-page__note">
        Leave it empty to go by “{player.username}”, your name from {providerNames[player.provider]}
        .
      </p>
      <fieldset disabled={isDisabled}>
        <legend>Avatar</legend>
        {avatarIds.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="avatar"
              value={id}
              checked={avatar === id}
              onChange={() => setAvatar(id)}
            />
            <Avatar id={id} />
            {avatarNames[id]}
          </label>
        ))}
      </fieldset>
      <div className="account-page__form-actions">
        <button type="submit" className="button" disabled={isDisabled}>
          Save
        </button>
        {onCancel && (
          <button
            type="button"
            className="button button--quiet"
            disabled={isDisabled}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
