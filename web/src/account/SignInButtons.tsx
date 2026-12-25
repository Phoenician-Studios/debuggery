import { providerNames, signInPaths, type Provider } from '../../../shared/signIn.ts';

interface SignInButtonsProps {
  providers: readonly Provider[];
  /** The lesson to come back to. Without one, signing in leads to Progress. */
  page?: string | undefined;
}

/** A button for each way to sign in. They're in a form, because signing in leaves the page. */
export function SignInButtons({ providers, page }: SignInButtonsProps) {
  return (
    <form className="sign-in-buttons" method="post">
      {page && <input type="hidden" name="page" value={page} />}
      {providers.map((provider) => (
        <button
          key={provider}
          type="submit"
          formAction={signInPaths[provider]}
          className={`button button--${provider === 'google' ? 'google' : 'quiet'}`}
        >
          {/* Google's rules ask for its logo on the button. A file, so other pages don't download it. */}
          {provider === 'google' && <img src="/google-logo.svg" alt="" width="20" height="20" />}
          Sign in with {providerNames[provider]}
        </button>
      ))}
    </form>
  );
}
