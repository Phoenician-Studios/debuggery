/** Whether the API sent the player back with word that signing in didn't work. */
export function isFailedSignIn(search: string): boolean {
  return new URLSearchParams(search).get('sign-in') === 'failed';
}
