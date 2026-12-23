import { universeHref } from '../bug-hunt/useHashRoute.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { usePageTitle } from '../pageTitle.ts';
import type { ChartedConstellation } from './chart.ts';
import { SmoothnessTest } from './SmoothnessTest.tsx';

interface AdminScreenProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
  isAdmin: boolean;
  onChange: (isAdmin: boolean) => void;
}

/** Reached by typing #/admin. Opens locked galaxies so their Levels can be reviewed. */
export function AdminScreen({ chart, isAdmin, onChange }: AdminScreenProps) {
  usePageTitle('Admin view');
  return (
    <section className="notice" aria-labelledby="admin-heading">
      <h1 id="admin-heading">Admin view</h1>
      <p>
        Opens every galaxy that has levels, so you can play them without unlocking them first. It
        only applies to this browser, and your scores still count.
      </p>
      <p role="status">Admin view is {isAdmin ? 'on' : 'off'}.</p>
      <p className="notice__actions">
        <button type="button" className="button" onClick={() => onChange(!isAdmin)}>
          Turn {isAdmin ? 'off' : 'on'}
        </button>
        <a href={universeHref}>Back to the map</a>
      </p>
      <SmoothnessTest chart={chart} />
    </section>
  );
}
