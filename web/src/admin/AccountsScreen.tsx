import { maxAccountsShown, type AdminAccount } from '../../../shared/adminAccounts.ts';
import { providerNames } from '../../../shared/signIn.ts';
import { adminAccountHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { useLoaded } from '../useLoaded.ts';
import { fetchAccounts } from './adminApi.ts';
import { AdminNav } from './AdminNav.tsx';
import { formatCount, formatDate } from './formats.ts';
import { LoadingAdmin } from './LoadingAdmin.tsx';
import { TotalsTable } from './TotalsTable.tsx';
import './admin.css';

/** Who has an account, with the ones worth a look on top. */
export function AccountsScreen() {
  const accounts = useLoaded(fetchAccounts);
  return accounts ? (
    <AccountsPage accounts={accounts} />
  ) : (
    <LoadingAdmin page="accounts" title="Accounts" />
  );
}

const columns = [
  { title: 'Account' },
  { title: 'Refused, 7 days', isNumber: true },
  { title: 'Started', isNumber: true },
  { title: 'Solved', isNumber: true },
  { title: 'Last used' },
  { title: 'Signed up' },
];

function AccountsPage({ accounts }: { accounts: AdminAccount[] }) {
  const headingRef = usePageHeading('Admin');
  return (
    <div className="admin-page">
      <AdminNav page="accounts" />
      <h1 ref={headingRef} tabIndex={-1}>
        Accounts
      </h1>
      <p className="admin-note">
        Accounts with refused requests come first, and then the ones used last. Started and solved
        are for the last 90 days. A few refused requests can come from a page that stayed open while
        the site changed. Hundreds mean that somebody is sending them by hand or with a script.
      </p>
      {accounts.length === maxAccountsShown && (
        <p>{`Only ${maxAccountsShown} accounts are here, and there may be more.`}</p>
      )}
      <TotalsTable name="Accounts" columns={columns}>
        {accounts.map((account) => (
          <tr key={account.id}>
            <th scope="row">
              <a href={adminAccountHref(String(account.id))}>{account.username}</a>{' '}
              <span className="totals-table__detail">
                {providerNames[account.provider]}
                {account.standing !== 'active' && `, ${account.standing}`}
              </span>
            </th>
            <td className="totals-table__number">{formatCount(account.refused)}</td>
            <td className="totals-table__number">{formatCount(account.started)}</td>
            <td className="totals-table__number">{formatCount(account.solved)}</td>
            <td className="totals-table__short">{formatDate(account.lastPlayedAt)}</td>
            <td className="totals-table__short">{formatDate(account.signedUpAt)}</td>
          </tr>
        ))}
      </TotalsTable>
    </div>
  );
}
