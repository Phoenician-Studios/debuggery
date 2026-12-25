import { providerNames, signInPaths, type Provider } from '../../../shared/signIn.ts';
import { GoogleLogo } from './GoogleLogo.tsx';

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
          {provider === 'google' && <GoogleLogo />}
          Sign in with {providerNames[provider]}
        </button>
      ))}
    </form>
  );
}
