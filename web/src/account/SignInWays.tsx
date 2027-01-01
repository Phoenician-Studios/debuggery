import { providerNames, signInPaths, type Provider } from '../../../shared/signIn.ts';

interface SignInWaysProps {
  providers: readonly Provider[];
  /** The page to come back to. */
  address: string;
}

/** A button for each way to sign in. It's a form, because signing in leaves the page. */
export function SignInWays({ providers, address }: SignInWaysProps) {
  return (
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
  );
}
