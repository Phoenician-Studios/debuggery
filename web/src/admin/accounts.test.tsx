// @vitest-environment jsdom
import { cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  maxAccountsShown,
  type AccountDetails,
  type AdminAccount,
} from '../../../shared/adminAccounts.ts';
import { standingChangeSchema } from '../../../shared/standing.ts';
import { adminAccountHref, adminAccountsHref, levelHref, problemHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { openSite, signedIn } from '../test/openSite.tsx';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await import('./AdminSection.tsx');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  goTo('');
});

const mira: AdminAccount = {
  id: 42,
  username: 'mira-dev',
  provider: 'github',
  signedUpAt: '2026-12-20T12:00:00.000Z',
  lastPlayedAt: '2027-01-05T12:00:00.000Z',
  standing: 'active',
  started: 12,
  solved: 9,
  refused: 0,
};
const sam: AdminAccount = {
  ...mira,
  id: -7,
  username: 'Sam',
  provider: 'google',
  standing: 'read-only',
  refused: 1200,
};

/** Opens a page of admin as an admin, with what the API answers at each path. */
function openAdmin(address: string, answers: Record<string, () => Response>) {
  return openSite(address, signedIn, (path) =>
    path === '/api/admin' ? new Response(null, { status: 204 }) : answers[path]?.(),
  );
}

const hasFocus = (name: string) =>
  waitFor(() => expect(screen.getByRole('heading', { level: 1, name })).toHaveFocus());

/** The rows of a table without its header, as the text of their cells. */
const rowsOf = (name: string) =>
  within(screen.getByRole('table', { name }))
    .getAllByRole('row')
    .slice(1)
    .map((row) => [...row.querySelectorAll('th, td')].map(({ textContent }) => textContent));

describe('the accounts in admin', () => {
  async function openAccounts(accounts: AdminAccount[]) {
    const site = openAdmin(adminAccountsHref, {
      '/api/admin/accounts': () => Response.json({ accounts }),
    });
    await hasFocus('Accounts');
    return site;
  }

  it('lists them with what they did, and a link to each', async () => {
    const { container } = await openAccounts([sam, mira]);

    expect(document.title).toBe('Accounts · Admin · Debuggery');
    expect(rowsOf('Accounts')).toEqual([
      ['Sam Google, read-only', '1,200', '12', '9', 'Jan 5, 2027', 'Dec 20, 2026'],
      ['mira-dev GitHub', '0', '12', '9', 'Jan 5, 2027', 'Dec 20, 2026'],
    ]);
    expect(screen.getByRole('link', { name: 'Sam' })).toHaveAttribute(
      'href',
      adminAccountHref('-7'),
    );
    expect(screen.queryByText(/^Only/)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says so when there are more than it shows', async () => {
    await openAccounts(Array.from({ length: maxAccountsShown }, (_, id) => ({ ...mira, id })));
    expect(screen.getByText(/^Only 200 accounts are here/)).toBeInTheDocument();
  });
});

describe('one account in admin', () => {
  const details: AccountDetails = {
    account: mira,
    standingChange: null,
    activity: [],
    refusals: [],
  };

  async function openAccount(answer: Partial<AccountDetails>) {
    const site = openAdmin(adminAccountHref('42'), {
      '/api/admin/account?id=42': () => Response.json({ ...details, ...answer }),
    });
    await hasFocus('mira-dev');
    return site;
  }

  it('shows what it started and solved, with what it did last on top', async () => {
    const { container } = await openAccount({
      activity: [
        { item: 'cart-map-json', event: 'solve', at: '2027-01-05T12:20:00.000Z' },
        { item: 'left-the-site', event: 'start', at: '2027-01-04T12:00:00.000Z' },
        { item: 'mailing-batches', event: 'start', at: '2027-01-03T12:00:00.000Z' },
        { item: 'cart-map-json', event: 'start', at: '2027-01-02T12:00:00.000Z' },
      ],
    });

    expect(document.title).toBe('mira-dev · Admin · Debuggery');
    expect(rowsOf('Started and solved')).toEqual([
      ['The cart that emptied itself Bug Hunt', 'Jan 2, 2027, 12:00 PM', 'Jan 5, 2027, 12:20 PM'],
      ['left-the-site No longer on the site', 'Jan 4, 2027, 12:00 PM', '–'],
      ['Split a mailing into batches Problems', 'Jan 3, 2027, 12:00 PM', '–'],
    ]);
    expect(screen.getByRole('link', { name: 'The cart that emptied itself' })).toHaveAttribute(
      'href',
      levelHref('cart-map-json'),
    );
    expect(screen.getByRole('link', { name: 'Split a mailing into batches' })).toHaveAttribute(
      'href',
      problemHref('mailing-batches'),
    );
    expect(screen.getByText('Nothing refused in the last 90 days.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says which requests were refused, in words', async () => {
    const { container } = await openAccount({
      refusals: [
        { day: '2027-01-05', reason: 'too-many', count: 1000 },
        { day: '2027-01-05', reason: 'invalid-body', count: 40 },
        { day: '2027-01-04', reason: 'unknown-id', count: 2 },
        { day: '2027-01-04', reason: 'too-large', count: 1 },
      ],
    });

    expect(rowsOf('Refused requests by day')).toEqual([
      ['Jan 5, 2027', 'Too many in a minute', '1,000'],
      ['Jan 5, 2027', 'Not what our pages send', '40'],
      ['Jan 4, 2027', 'Named something the site doesn’t have', '2'],
      ['Jan 4, 2027', 'Too large', '1'],
    ]);
    expect(screen.getByText('Nothing in the last 90 days.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says so when the account is gone', async () => {
    const { container } = openAdmin(adminAccountHref('42'), {
      '/api/admin/account?id=42': () => Response.json({ error: 'gone' }, { status: 410 }),
    });

    await hasFocus('Account deleted');
    expect(screen.getByRole('link', { name: '← Accounts' })).toHaveAttribute(
      'href',
      adminAccountsHref,
    );
    await expectNoAxeViolations(container);
  });

  describe('what it may do', () => {
    const standingOf = () =>
      within(screen.getByRole('group', { name: 'What it may do' })).getByRole('radio', {
        checked: true,
      });

    /** An admin's page for an account, and what the page asks the API to change. */
    async function openWithChanges(respond: () => Response) {
      const changes: unknown[] = [];
      let current = details;
      openSite(adminAccountHref('42'), signedIn, (path, body) => {
        if (path === '/api/admin') return new Response(null, { status: 204 });
        if (path === '/api/admin/account?id=42') return Response.json(current);
        if (path !== '/api/admin/account/standing') return undefined;
        changes.push(body);
        const response = respond();
        if (response.ok) {
          current = {
            ...details,
            account: { ...mira, standing: standingChangeSchema.parse(body).standing },
            standingChange: { at: '2027-01-05T12:00:00.000Z', by: 'the-admin' },
          };
        }
        return response;
      });
      await hasFocus('mira-dev');
      return changes;
    }

    it('changes when an admin saves another choice', async () => {
      const user = userEvent.setup();
      const changes = await openWithChanges(() => new Response(null, { status: 204 }));
      expect(standingOf()).toHaveAccessibleName(/^Active/);

      await user.click(screen.getByRole('radio', { name: /^Blocked/ }));
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(
        await screen.findByText('Blocked since Jan 5, 2027, 12:00 PM, set by the-admin.'),
      ).toBeVisible();
      expect(screen.getByText('Saved. It counts from the account’s next request.')).toBeVisible();
      expect(changes).toEqual([{ id: 42, standing: 'blocked' }]);
      await expectNoAxeViolations(document.body);
    });

    it.each([
      [409, 'This account is on the list of admins, so it can’t be limited.'],
      [410, 'This account has been deleted.'],
      [500, 'That didn’t save. Reload the page and try again.'],
    ])('says why when the API answers %i', async (status, text) => {
      const user = userEvent.setup();
      await openWithChanges(() => Response.json({}, { status }));
      await user.click(screen.getByRole('radio', { name: /^Read-only/ }));
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(await screen.findByText(text)).toBeVisible();
      expect(standingOf()).toHaveAccessibleName(/^Read-only/);
    });
  });
});
