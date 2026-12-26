/** Whether whoever is signed in may see admin. The server checks again on every admin request. */
export async function askIsAdmin(): Promise<boolean> {
  const { status } = await fetch('/api/admin');
  if (status === 204) return true;
  if (status === 404) return false;
  throw new Error(`The API answered ${status}`);
}
