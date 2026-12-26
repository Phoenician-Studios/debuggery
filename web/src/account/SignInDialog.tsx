import { providerNames, signInPaths, type Provider } from '../../../shared/signIn.ts';
import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import { ModalDialog } from '../ModalDialog.tsx';

const headingId = 'sign-in-heading';
const messageId = 'sign-in-message';

interface SignInDialogProps {
  providers: readonly Provider[];
  /** The page to come back to. */
  address: string;
  /** What the player is doing on that page doesn't survive leaving it. */
  startsOver: boolean;
  /** The player tried, and is back because it didn't work. */
  hasFailed: boolean;
  onClose: () => void;
}

/** Says what an account is for, with a button for each way to sign in. */
export function SignInDialog({
  providers,
  address,
  startsOver,
  hasFailed,
  onClose,
}: SignInDialogProps) {
  return (
    <ModalDialog
      labelledBy={headingId}
      describedBy={hasFailed ? messageId : undefined}
      onClose={onClose}
    >
      <div className="modal__content">
        <h2 id={headingId}>Sign in</h2>
        {hasFailed && (
          <p id={messageId} className="sign-in__problem">
            Signing in didn’t work. Try again in a few minutes.
          </p>
        )}
        <p>
          An account saves your progress, so you can play on any device. You can play everything
          without one.
        </p>
        {startsOver && <p>This bug starts over when you come back.</p>}
        {/* A form, because signing in leaves the page. */}
        <form className="sign-in__ways" method="post">
          <input type="hidden" name="page" value={address} />
          {providers.map((provider) => (
            <button
              key={provider}
              type="submit"
              formAction={signInPaths[provider]}
              className={`button button--${provider === 'google' ? 'google' : 'quiet'}`}
            >
              {/* Google's rules ask for its logo. Files, so nobody downloads them before they're needed. */}
              <img src={`/${provider}-logo.svg`} alt="" width="20" height="20" />
              Continue with {providerNames[provider]}
            </button>
          ))}
        </form>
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
