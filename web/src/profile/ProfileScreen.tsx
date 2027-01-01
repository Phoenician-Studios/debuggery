import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Profile } from '../../../shared/profile.ts';
import { saveProfileOutcome } from '../account/accountOutcomes.ts';
import { FocusedStatus } from '../account/FocusedStatus.tsx';
import { NameAndAvatarForm } from '../account/NameAndAvatarForm.tsx';
import { useAccountRequest } from '../account/useAccountRequest.ts';
import { settingsHref } from '../addresses/hrefs.ts';
import type { ClearableStore } from '../storage/store.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../account/useAccount.ts';
import { PlayerHeader } from './PlayerHeader.tsx';
import { SignedOutProfile } from './SignedOutProfile.tsx';
import { FinishedSection } from './FinishedSection.tsx';
import '../account/account.css';
import './profile.css';

interface ProfileScreenProps {
  store: ClearableStore;
  account: Pick<Account, 'session' | 'saveStatus' | 'saveProfile'>;
}

/** The player's own page: who they are here, and what they've done. Nobody else can open it. */
export default function ProfileScreen({ store, account }: ProfileScreenProps) {
  const headingRef = usePageHeading();
  const { isRunning, message, run, clearMessage } = useAccountRequest();
  const [isEditing, setIsEditing] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const { session, saveStatus, saveProfile } = account;
  const player = session?.player;
  const canEdit = player?.standing === 'active' && !isEditing;

  function handleSave(profile: Profile) {
    void run(async () => {
      const isSaved = await saveProfile(profile);
      if (isSaved) setIsEditing(false);
      return isSaved;
    }, saveProfileOutcome);
  }

  function handleCancel() {
    clearMessage();
    // The button has to be back on the page before it can have the focus again.
    flushSync(() => setIsEditing(false));
    editRef.current?.focus();
  }

  return (
    <div className="profile-page">
      <h1 ref={headingRef} tabIndex={-1}>
        Profile
      </h1>
      <FocusedStatus message={message} className="profile-page__message" />
      {player ? (
        <>
          <PlayerHeader
            player={player}
            editRef={editRef}
            onEdit={canEdit ? () => setIsEditing(true) : undefined}
          />
          {isEditing && (
            <NameAndAvatarForm
              player={player}
              isDisabled={isRunning}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}
          <FinishedSection store={store} saveStatus={saveStatus} />
          <p>
            To sign out everywhere or delete your account, go to <a href={settingsHref}>Settings</a>
            .
          </p>
        </>
      ) : (
        <SignedOutProfile session={session ?? null} />
      )}
    </div>
  );
}
