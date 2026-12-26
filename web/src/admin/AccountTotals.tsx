import type { AdminTotals } from '../../../shared/adminTotals.ts';
import { formatCount, formatDay } from './formats.ts';
import { TotalsTable } from './TotalsTable.tsx';

const signUpColumns = [{ title: 'Day' }, { title: 'Sign-ups', isNumber: true }];

export function AccountTotals({ accounts }: Pick<AdminTotals, 'accounts'>) {
  const { total, usedIn7Days, usedIn30Days, signUps } = accounts;
  return (
    <section className="account-totals" aria-labelledby="accounts-heading">
      <h2 id="accounts-heading">Accounts</h2>
      <p className="admin-note">
        A deleted account disappears from all of these numbers, its sign-up included. An account
        counts as used when somebody opens the site signed in, and that’s noted at most once a day.
        Days are in UTC.
      </p>
      <dl className="admin-figures">
        <Figure name="Accounts" count={total} />
        <Figure name="Used in the last 7 days" count={usedIn7Days} />
        <Figure name="Used in the last 30 days" count={usedIn30Days} />
      </dl>
      <h3>Sign-ups in the last 30 days</h3>
      {signUps.length === 0 ? (
        <p>Nobody signed up in the last 30 days.</p>
      ) : (
        <TotalsTable name="Sign-ups by day" columns={signUpColumns}>
          {signUps.map(({ day, count }) => (
            <tr key={day}>
              <th scope="row">{formatDay(day)}</th>
              <td className="totals-table__number">{formatCount(count)}</td>
            </tr>
          ))}
        </TotalsTable>
      )}
    </section>
  );
}

function Figure({ name, count }: { name: string; count: number }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{formatCount(count)}</dd>
    </div>
  );
}
