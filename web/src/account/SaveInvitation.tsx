import { use, useState } from 'react';
import type { ItemId } from '../catalog/itemId.ts';
import './save-invitation.css';
import type { KeyValueStore } from '../storage/store.ts';
import { FocusedStatus, type AccountMessage } from './FocusedStatus.tsx';
import { isTimeToInvite, saveDeclined } from './invitation.ts';
import { SignInButton } from './SignInButton.tsx';
import { SignInContext } from './signInContext.ts';

const declined: AccountMessage = {
  text: 'We won’t ask again. You can still sign in at the top of the page.',
};

interface SaveInvitationProps {
  store: KeyValueStore;
  /** What was just solved. */
  currentId: ItemId;
}

/** Says once that signing in keeps what was solved. It's part of the page, so it covers nothing. */
export function SaveInvitation({ store, currentId }: SaveInvitationProps) {
  const isOffered = use(SignInContext) !== null;
  const [message, setMessage] = useState<AccountMessage | null>(null);
  if (message) return <FocusedStatus message={message} className="save-invitation__declined" />;
  if (!isOffered || !isTimeToInvite(store, currentId)) return null;
  return (
    <aside className="save-invitation" aria-label="Save your progress">
      <p>
        What you’ve solved is saved only in this browser. Sign in to keep it and play on any device.
      </p>
      <div className="save-invitation__choices">
        <SignInButton className="button button--quiet">Sign in</SignInButton>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            saveDeclined(store);
            setMessage(declined);
          }}
        >
          No thanks
        </button>
      </div>
    </aside>
  );
}
