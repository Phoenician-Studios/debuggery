import type { AdminTotals } from '../../../shared/adminTotals.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { SmoothnessTest } from '../galaxy/SmoothnessTest.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { useLoaded } from '../useLoaded.ts';
import { AccountTotals } from './AccountTotals.tsx';
import { fetchTotals } from './adminApi.ts';
import { AdminNav } from './AdminNav.tsx';
import { CrashTotals } from './CrashTotals.tsx';
import { LoadingAdmin } from './LoadingAdmin.tsx';
import { PlayTotals } from './PlayTotals.tsx';
import './admin.css';

const chart = chartGalaxies(chartedGalaxies, levels);

/** What the site counts, and tools for looking after it. */
export function AdminScreen() {
  const totals = useLoaded(fetchTotals);
  return totals ? <AdminPage totals={totals} /> : <LoadingAdmin page="totals" title="Admin" />;
}

function AdminPage({ totals }: { totals: AdminTotals }) {
  const headingRef = usePageHeading();
  return (
    <div className="admin-page">
      <AdminNav page="totals" />
      <h1 ref={headingRef} tabIndex={-1}>
        Admin
      </h1>
      <AccountTotals accounts={totals.accounts} />
      <PlayTotals plays={totals.plays} />
      <CrashTotals crashes={totals.crashes} />
      <SmoothnessTest chart={chart} />
    </div>
  );
}
