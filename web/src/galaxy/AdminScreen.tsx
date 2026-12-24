import { universeHref } from '../bug-hunt/useHashRoute.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { usePageTitle } from '../pageTitle.ts';
import type { ChartedConstellation } from './chart.ts';
import { SmoothnessTest } from './SmoothnessTest.tsx';

interface AdminScreenProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
}

/** Reached by typing #/admin. Tools for looking after the site. */
export default function AdminScreen({ chart }: AdminScreenProps) {
  usePageTitle('Admin view');
  return (
    <section className="notice" aria-labelledby="admin-heading">
      <h1 id="admin-heading">Admin view</h1>
      <SmoothnessTest chart={chart} />
      <p className="notice__actions">
        <a href={universeHref}>Back to the map</a>
      </p>
    </section>
  );
}
