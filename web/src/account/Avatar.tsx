/** A player's picture. Their name is always beside it, so screen readers skip it. */
export function Avatar({ id }: { id: string }) {
  return <img className="avatar" src={`/avatars/${id}.svg`} alt="" width="24" height="24" />;
}
