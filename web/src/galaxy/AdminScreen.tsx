import { universeHref } from '../bug-hunt/useHashRoute.ts';

interface AdminScreenProps {
  isAdmin: boolean;
  onChange: (isAdmin: boolean) => void;
}

/** Reached by typing #/admin. Opens locked galaxies so their Levels can be reviewed. */
export function AdminScreen({ isAdmin, onChange }: AdminScreenProps) {
  return (
    <section className="notice" aria-labelledby="admin-heading">
      <h1 id="admin-heading">Admin view</h1>
      <p>
        Opens every galaxy that has Levels, whether or not you’ve earned it, so you can review and
        play them. It’s remembered in this browser only, and your scores still count.
      </p>
      <p role="status">Admin view is {isAdmin ? 'on' : 'off'}.</p>
      <p className="notice__actions">
        <button type="button" className="button" onClick={() => onChange(!isAdmin)}>
          Turn {isAdmin ? 'off' : 'on'}
        </button>
        <a href={universeHref}>Back to the map</a>
      </p>
    </section>
  );
}
