import {
  maxAccountsShown,
  type AccountDetails,
  type AdminAccount,
} from '../../shared/adminAccounts.ts';
import { daysBefore } from './days.ts';

interface AccountRow extends Omit<AdminAccount, 'provider'> {
  googleId: string | null;
}

/** Takes the first of the last 7 days as its first value. */
const accountColumns = `
  github_id AS id, google_id AS googleId, username,
  signed_up_at AS signedUpAt, last_played_at AS lastPlayedAt, standing,
  (SELECT COUNT(*) FROM activity
   WHERE activity.github_id = players.github_id AND event = 'start') AS started,
  (SELECT COUNT(*) FROM activity
   WHERE activity.github_id = players.github_id AND event = 'solve') AS solved,
  (SELECT COALESCE(SUM(count), 0) FROM refusals
   WHERE refusals.github_id = players.github_id AND day >= ?1) AS refused`;

/** Today is one of them. */
const firstOf7Days = (now: Date) => daysBefore(now, 6).slice(0, 10);

const toAccount = ({ googleId, ...account }: AccountRow): AdminAccount => ({
  ...account,
  provider: googleId === null ? 'github' : 'google',
});

/** The accounts for an admin to look through: first the ones we refused something, then the last used. */
export async function listAccounts(db: D1Database, now: Date): Promise<AdminAccount[]> {
  const { results } = await db
    .prepare(
      `SELECT ${accountColumns} FROM players ORDER BY refused DESC, last_played_at DESC LIMIT ?2`,
    )
    .bind(firstOf7Days(now), maxAccountsShown)
    .all<AccountRow>();
  return results.map(toAccount);
}

/** What an account has done, with the newest first. Null once it has been deleted. */
export async function findAccount(
  db: D1Database,
  id: number,
  now: Date,
): Promise<AccountDetails | null> {
  const row = await db
    .prepare(`SELECT ${accountColumns} FROM players WHERE github_id = ?2`)
    .bind(firstOf7Days(now), id)
    .first<AccountRow>();
  if (!row) return null;

  const [standingChange, activity, refusals] = await Promise.all([
    db
      .prepare(
        `SELECT standing_since AS at,
           (SELECT username FROM players AS admins
            WHERE admins.github_id = players.standing_set_by) AS by
         FROM players WHERE github_id = ? AND standing_since IS NOT NULL`,
      )
      .bind(id)
      .first<AccountDetails['standingChange']>(),
    db
      .prepare('SELECT item, event, at FROM activity WHERE github_id = ? ORDER BY at DESC')
      .bind(id)
      .all<AccountDetails['activity'][number]>(),
    db
      .prepare(
        'SELECT day, reason, count FROM refusals WHERE github_id = ? ORDER BY day DESC, count DESC, reason',
      )
      .bind(id)
      .all<AccountDetails['refusals'][number]>(),
  ]);
  return {
    account: toAccount(row),
    standingChange,
    activity: activity.results,
    refusals: refusals.results,
  };
}
