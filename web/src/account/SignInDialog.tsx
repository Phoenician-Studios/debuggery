import type { Provider } from '../../../shared/signIn.ts';
import { privacyHref } from '../addresses/hrefs.ts';
import { ModalDialog } from '../ModalDialog.tsx';
import { SignInWays } from './SignInWays.tsx';

const headingId = 'sign-in-heading';
const messageId = 'sign-in-message';

interface SignInDialogProps {
  providers: readonly Provider[];
  /** The page to come back to. */
  address: string;
  /** The player tried, and is back because it didn't work. */
  hasFailed: boolean;
  onClose: () => void;
}

/** Says what an account is for, with a button for each way to sign in. */
export function SignInDialog({ providers, address, hasFailed, onClose }: SignInDialogProps) {
  return (
    <ModalDialog
      labelledBy={headingId}
      describedBy={hasFailed ? messageId : undefined}
      onClose={onClose}
    >
      <div className="modal__content">
        <h2 id={headingId}>Create an account or sign in</h2>
        {hasFailed && (
          <p id={messageId} className="sign-in__problem">
            Signing in didn’t work. Try again in a few minutes.
          </p>
        )}
        <p>
          With an account you can play everything here, and your progress is saved on any device.
          It’s free, and the first time you sign in creates it.
        </p>
        <SignInWays providers={providers} address={address} />
        <div className="sign-in__end">
          <a href={privacyHref} onClick={onClose}>
            What we store
          </a>
          <button type="button" className="text-button" onClick={onClose}>
            Not now
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
