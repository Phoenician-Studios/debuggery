import { z } from 'zod/mini';
import { accountDetailsSchema, accountListSchema } from '../../shared/adminAccounts.ts';
import { standingChangeSchema } from '../../shared/standing.ts';
import { findAccount, listAccounts } from './accountsStore.ts';
import { requireAdmin } from './adminGate.ts';
import { isListedAdmin } from './adminList.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { readBody } from './readBody.ts';
import { findProviderAccount, saveStanding } from './standingStore.ts';

/** A player's id. Those of Google accounts are negative. */
const idSchema = z.pipe(z.pipe(z.string().check(z.regex(/^-?\d+$/)), z.transform(Number)), z.int());

/** Who has an account, for an admin to read. The gate has turned everyone else away. */
export async function showAccounts(_request: Request, env: Env): Promise<Response> {
  return Response.json(
    accountListSchema.parse({ accounts: await listAccounts(env.DB, new Date()) }),
  );
}

/** What one account has done. */
export async function showAccount(request: Request, env: Env): Promise<Response> {
  const { success, data: id } = idSchema.safeParse(new URL(request.url).searchParams.get('id'));
  if (!success) throw refusal(400, 'invalid-id', 'The address had no id of an account');

  const details = await findAccount(env.DB, id, new Date());
  if (!details) throw refusal(410, 'gone', 'The account has been deleted');
  return Response.json(accountDetailsSchema.parse(details));
}

/** Limits or blocks an account, or lifts that again. It counts from the account's next request. */
export async function setStanding(request: Request, env: Env): Promise<Response> {
  const change = await readBody(request, standingChangeSchema);
  const admin = await requireAdmin(request, env);
  const account = await findProviderAccount(env.DB, change.id);
  // A mistake here could lock everyone out of admin. Lifting a limit never does.
  if (account && change.standing !== 'active' && isListedAdmin(env.ADMINS, account)) {
    throw refusal(409, 'admin', 'The account is on the list of admins');
  }
  if (!account || !(await saveStanding(env.DB, change, admin.id, new Date()))) {
    throw refusal(410, 'gone', 'The account has been deleted');
  }
  return new Response(null, { status: 204 });
}
