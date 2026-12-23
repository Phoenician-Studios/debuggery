export type SignInProblem = 'cancelled' | 'failed';

/** Reads why a sign-in didn't finish from the address the API sent the player back to. */
export function parseSignInProblem(search: string): SignInProblem | null {
  const problem = new URLSearchParams(search).get('sign-in');
  return problem === 'cancelled' || problem === 'failed' ? problem : null;
}

export const signInProblemText: Record<SignInProblem, string> = {
  cancelled: 'You cancelled signing in. You can keep playing without an account.',
  failed: 'Signing in with GitHub didn’t work. Try again in a few minutes.',
};
