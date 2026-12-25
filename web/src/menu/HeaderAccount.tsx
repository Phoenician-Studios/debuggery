import { lessonPageSchema } from '../../../shared/lessonPage.ts';
import { providerNames, signInPaths } from '../../../shared/signIn.ts';
import type { Session } from '../account/session.ts';
import { SignInButtons } from '../account/SignInButtons.tsx';
import { progressHref } from './places.ts';

const choicesId = 'sign-in-choices';

interface HeaderAccountProps {
  address: string;
  session: Session | null;
  /** Something to solve is open. */
  isWorkspace: boolean;
}

/** The way to sign in, or who is signed in. Shows nothing on a site that can't sign people in. */
export function HeaderAccount({ address, session, isWorkspace }: HeaderAccountProps) {
  if (session?.player) {
    const { username } = session.player;
    return (
      <a className="site-header__player" href={progressHref} title={username}>
        <span className="visually-hidden">Signed in as</span> {username}
      </a>
    );
  }
  // Signing in leaves the page, and one stray press would lose whatever isn't saved yet.
  const [provider, ...others] = session?.signInWith ?? [];
  if (!provider || isWorkspace) return null;
  // Signing in comes back to the lesson, and from anywhere else to Progress.
  const page = lessonPageSchema.safeParse(address).data;

  if (others.length > 0) {
    return (
      <div className="site-header__sign-in">
        <button type="button" popoverTarget={choicesId}>
          Sign in
        </button>
        <div id={choicesId} className="site-header__choices" popover="auto">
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
