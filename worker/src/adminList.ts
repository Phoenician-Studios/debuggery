import type { Provider } from '../../shared/signIn.ts';

/**
 * What an entry can look like. Both providers give ids made of digits, so a username or an email
 * address is a mistake. GitHub's ids are numbers, so a zero in front is one too.
 */
const entries: Record<Provider, RegExp> = {
  github: /^github:[1-9]\d*$/,
  google: /^google:\d+$/,
};

type AdminList = { accounts: string[] } | { problem: string };

/**
 * The accounts on the list, each as its provider and the id that provider gives it. One entry that
 * can't be read spoils the whole list. The problem says which one, and not what's in it, because it
 * goes to the log.
 */
export function readAdminList(text = ''): AdminList {
  if (text.trim() === '') return { problem: 'ADMINS is missing or empty' };

  const accounts = text.split(',').map((entry) => entry.trim());
  const brokenAt = accounts.findIndex(
    (account) => !Object.values(entries).some((entry) => entry.test(account)),
  );
  if (brokenAt !== -1) return { problem: `Entry ${brokenAt + 1} in ADMINS can’t be read` };
  return { accounts };
}

/** Whether an account is on the list. Nobody is while the list can't be read. */
export function isListedAdmin(text: string | undefined, account: string): boolean {
  const list = readAdminList(text);
  return 'accounts' in list && list.accounts.includes(account);
}
