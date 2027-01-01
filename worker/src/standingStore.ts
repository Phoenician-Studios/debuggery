import type { Provider } from '../../shared/signIn.ts';
import type { StandingChange } from '../../shared/standing.ts';
import { idColumns, type Identity } from './provider.ts';
import { keyedHash } from './tokens.ts';

/** Changes what an account may do, and answers whether the account was still there. */
export async function saveStanding(
  db: D1Database,
  { id, standing }: StandingChange,
  adminId: number,
  now: Date,
): Promise<boolean> {
  const { meta } = await db
    .prepare(
      'UPDATE players SET standing = ?, standing_since = ?, standing_set_by = ? WHERE github_id = ?',
    )
    .bind(standing, now.toISOString(), adminId, id)
    .run();
  return meta.changes > 0;
}

/** An account the way its provider knows it, such as `github:1234`. Null once it's deleted. */
export async function findProviderAccount(db: D1Database, id: number): Promise<string | null> {
  return db
    .prepare(
      `SELECT COALESCE('google:' || google_id, 'github:' || github_id) AS account
       FROM players WHERE github_id = ?`,
    )
    .bind(id)
    .first<string>('account');
}

interface ProviderAccount {
  provider: Provider;
  id: string | number;
}

/**
 * What a deleted account's standing is kept under. GitHub's ids are short numbers, so a plain hash
 * could be undone by trying them all. The secret is the one the site already has from the provider.
 */
export const standingKey = (clientSecret: string, { provider, id }: ProviderAccount) =>
  keyedHash(clientSecret, `standing of ${provider}:${id}`);

/** Keeps the standing of an account that's about to be deleted, unless nobody has limited it. */
export const keepStanding = (db: D1Database, playerId: number, key: string, now: Date) =>
  db
    .prepare(
      `INSERT OR REPLACE INTO kept_standings (account_key, standing, since, set_by, deleted_at)
       SELECT ?2, standing, standing_since, standing_set_by, ?3
       FROM players WHERE github_id = ?1 AND standing <> 'active'`,
    )
    .bind(playerId, key, now.toISOString());

/** Gives an account that was deleted its standing back. Most have none, and then nothing happens. */
export async function restoreStanding(
  db: D1Database,
  { provider, id }: Identity,
  key: string,
): Promise<void> {
  await db.batch([
    db
      .prepare(
        `UPDATE players
         SET standing = kept.standing, standing_since = kept.since, standing_set_by = kept.set_by
         FROM kept_standings AS kept WHERE kept.account_key = ? AND players.${idColumns[provider]} = ?`,
      )
      .bind(key, id),
    db.prepare('DELETE FROM kept_standings WHERE account_key = ?').bind(key),
  ]);
}
