import { levels } from '../bug-hunt/catalog.ts';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { SmoothnessTest } from '../galaxy/SmoothnessTest.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';

const chart = chartGalaxies(chartedGalaxies, levels);

/** Tools for looking after the site. */
export function AdminScreen() {
  const headingRef = usePageHeading();
  return (
    <section className="notice" aria-labelledby="admin-heading">
      <h1 id="admin-heading" ref={headingRef} tabIndex={-1}>
        Admin
      </h1>
      <SmoothnessTest chart={chart} />
    </section>
  );
}
