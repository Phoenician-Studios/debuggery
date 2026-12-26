import { lessonPageSchema } from '../../../shared/lessonPage.ts';
import { providerNames, signInPaths, type Provider } from '../../../shared/signIn.ts';
import { SignInButtons } from '../account/SignInButtons.tsx';

const choicesId = 'sign-in-choices';

interface HeaderSignInProps {
  address: string;
  /** Empty on a site that can't sign people in, which then shows nothing here. */
  signInWith: readonly Provider[];
  /** Something to solve is open. */
  isWorkspace: boolean;
}

/** A button that signs in, or opens a choice when there's more than one way to. */
export function HeaderSignIn({ address, signInWith, isWorkspace }: HeaderSignInProps) {
  // Signing in leaves the page, and one stray press would lose whatever isn't saved yet.
  const [provider, ...others] = signInWith;
  if (!provider || isWorkspace) return null;
  // Signing in comes back to the lesson, and from anywhere else to Progress.
  const page = lessonPageSchema.safeParse(address).data;

  if (others.length > 0) {
    return (
      <div className="site-header__sign-in">
        <button type="button" popoverTarget={choicesId}>
          Sign in
        </button>
        <div id={choicesId} className="site-header__menu" popover="auto">
          <SignInButtons providers={[provider, ...others]} page={page} />
        </div>
      </div>
    );
  }
  return (
    <form className="site-header__sign-in" method="post" action={signInPaths[provider]}>
      {page && <input type="hidden" name="page" value={page} />}
      <button type="submit" aria-label={`Sign in with ${providerNames[provider]}`}>
        Sign in
      </button>
    </form>
  );
}
