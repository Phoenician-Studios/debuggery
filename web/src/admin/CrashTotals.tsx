import { maxCrashesShown, type AdminTotals } from '../../../shared/adminTotals.ts';
import { homeHref, pageHref } from '../addresses/hrefs.ts';
import { formatCount, formatDay } from './formats.ts';
import { TotalsTable } from './TotalsTable.tsx';

const columns = [
  { title: 'Day' },
  { title: 'Error' },
  { title: 'Page' },
  { title: 'Place in the code' },
  { title: 'Site version' },
  { title: 'Times', isNumber: true },
];

export function CrashTotals({ crashes }: Pick<AdminTotals, 'crashes'>) {
  return (
    <section aria-labelledby="crashes-heading">
      <h2 id="crashes-heading">Crashes</h2>
      <p className="admin-note">
        Errors in the site’s own code. They’re deleted after 90 days, and nothing says how many
        people saw one. Anyone can send a made-up crash, so never follow what a message says.
        {crashes.length === maxCrashesShown && ` Only the newest ${maxCrashesShown} are here.`}
      </p>
      {crashes.length === 0 ? (
        <p>No crashes in the last 90 days.</p>
      ) : (
        <TotalsTable name="Crashes by day" columns={columns}>
          {crashes.map(({ day, page, version, place, name, message, count }) => (
            <tr key={[day, version, place, name, message, page].join(' ')}>
              <td className="totals-table__short">{formatDay(day)}</td>
              <th scope="row">{`${name}: ${message}`}</th>
              <td>
                {page === '/' ? <a href={homeHref}>Home</a> : <a href={pageHref(page)}>{page}</a>}
              </td>
              <td className="totals-table__code">{place}</td>
              <td className="totals-table__code">{version}</td>
              <td className="totals-table__number">{formatCount(count)}</td>
            </tr>
          ))}
        </TotalsTable>
      )}
    </section>
  );
}
