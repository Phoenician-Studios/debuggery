import { useState } from 'react';
import type { AccountDetails, RefusalReason } from '../../../shared/adminAccounts.ts';
import { providerNames } from '../../../shared/signIn.ts';
import type { StandingChange } from '../../../shared/standing.ts';
import { adminAccountsHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { useLoaded } from '../useLoaded.ts';
import { accountActivity } from './accountActivity.ts';
import { fetchAccount, saveStanding, type ChangeOutcome } from './adminApi.ts';
import { AdminNav } from './AdminNav.tsx';
import { formatCount, formatDate, formatDay, formatMoment } from './formats.ts';
import { LoadingAdmin } from './LoadingAdmin.tsx';
import { PageCell } from './PageCell.tsx';
import { StandingForm } from './StandingForm.tsx';
import { TotalsTable } from './TotalsTable.tsx';
import './admin.css';

/** What one account did. */
export function AccountScreen({ accountId }: { accountId: string }) {
  const details = useLoaded(() => fetchAccount(accountId));
  if (details === undefined) return <LoadingAdmin page="accounts" title="Account" />;
  return details ? <AccountPage loaded={details} /> : <DeletedAccount />;
}

function AccountPage({ loaded }: { loaded: AccountDetails }) {
  const headingRef = usePageHeading('Admin');
  const [details, setDetails] = useState(loaded);
  const { account, standingChange, activity, refusals } = details;

  async function changeStanding(change: StandingChange): Promise<ChangeOutcome> {
    const outcome = await saveStanding(change);
    if (outcome !== 'saved') return outcome;
    // Without an answer, what's here is only missing who did it and when.
    const changed = await fetchAccount(String(account.id)).catch(() => null);
    if (changed) setDetails(changed);
    return outcome;
  }

  return (
    <div className="admin-page">
      <AdminNav page="accounts" />
      <AllAccounts />
      <h1 ref={headingRef} tabIndex={-1}>
        {account.username}
      </h1>
      <p className="admin-note">
        {providerNames[account.provider]}. Signed up {formatDate(account.signedUpAt)}, last used{' '}
        {formatDate(account.lastPlayedAt)}.
      </p>
      <StandingForm account={account} standingChange={standingChange} onChange={changeStanding} />
      <Refusals refusals={refusals} />
      <Activity activity={activity} />
    </div>
  );
}

const reasons: Record<RefusalReason, string> = {
  'too-many': 'Too many in a minute',
  'too-large': 'Too large',
  'invalid-body': 'Not what our pages send',
  'unknown-id': 'Named something the site doesn’t have',
};

const refusalColumns = [{ title: 'Day' }, { title: 'Reason' }, { title: 'Times', isNumber: true }];

function Refusals({ refusals }: Pick<AccountDetails, 'refusals'>) {
  return (
    <section className="account-refusals" aria-labelledby="refusals-heading">
      <h2 id="refusals-heading">Refused requests</h2>
      {refusals.length === 0 ? (
        <p>Nothing refused in the last 90 days.</p>
      ) : (
        <TotalsTable name="Refused requests by day" columns={refusalColumns}>
          {refusals.map(({ day, reason, count }) => (
            <tr key={`${day} ${reason}`}>
              <td className="totals-table__short">{formatDay(day)}</td>
              <th scope="row">{reasons[reason]}</th>
              <td className="totals-table__number">{formatCount(count)}</td>
            </tr>
          ))}
        </TotalsTable>
      )}
    </section>
  );
}

const activityColumns = [{ title: 'Title' }, { title: 'Started' }, { title: 'Solved' }];

function Activity({ activity }: Pick<AccountDetails, 'activity'>) {
  return (
    <section aria-labelledby="activity-heading">
      <h2 id="activity-heading">Started and solved</h2>
      <p className="admin-note">
        The first time for each, in the last 90 days. Days and times are in UTC. What somebody did
        before signing in, or again in another browser, isn’t here.
      </p>
      {activity.length === 0 ? (
        <p>Nothing in the last 90 days.</p>
      ) : (
        <TotalsTable name="Started and solved" columns={activityColumns}>
          {accountActivity(activity).map(({ id, startedAt, solvedAt, ...page }) => (
            <tr key={id}>
              <PageCell {...page} />
              <Moment at={startedAt} />
              <Moment at={solvedAt} />
            </tr>
          ))}
        </TotalsTable>
      )}
    </section>
  );
}

const Moment = ({ at }: { at: string | null }) => (
  <td className="totals-table__short">{at === null ? '–' : formatMoment(at)}</td>
);

function DeletedAccount() {
  const headingRef = usePageHeading('Admin');
  return (
    <div className="admin-page">
      <AdminNav page="accounts" />
      <AllAccounts />
      <h1 ref={headingRef} tabIndex={-1}>
        Account deleted
      </h1>
      <p>Its owner deleted it, or nobody used it for two years. Everything about it is gone.</p>
    </div>
  );
}

const AllAccounts = () => (
  <a className="back-link" href={adminAccountsHref}>
    ← Accounts
  </a>
);
