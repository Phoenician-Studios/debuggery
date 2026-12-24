import { lessonPageSchema } from '../../../shared/lessonPage.ts';
import type { Session } from '../account/session.ts';
import { progressHref } from './places.ts';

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
  if (!session?.signInAvailable || isWorkspace) return null;
  return (
    <form className="site-header__sign-in" method="post" action="/api/sign-in">
      {lessonPageSchema.safeParse(address).success && (
        // Signing in comes back to the lesson, and from anywhere else to Progress.
        <input type="hidden" name="page" value={address} />
      )}
      <button type="submit" aria-label="Sign in with GitHub">
        Sign in
      </button>
    </form>
  );
}
