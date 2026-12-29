// @vitest-environment jsdom
import { act, cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { maxCrashesShown, type AdminTotals } from '../../../shared/adminTotals.ts';
import {
  adminFeedbackHref,
  adminHref,
  adminSupportHref,
  feedbackHref,
  levelHref,
  problemHref,
  supportHref,
} from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { openSite, signedIn, signedOut } from '../test/openSite.tsx';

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

const noTotals: AdminTotals = {
  accounts: { total: 1, usedIn7Days: 1, usedIn30Days: 1, signUps: [] },
  plays: [],
  crashes: [],
};

/** The site at an address, with an API that gives this answer to whoever asks for admin. */
function openAdmin(
  address: string,
  adminAnswer: () => Response,
  session = signedOut,
  totals: AdminTotals | null = noTotals,
) {
  return openSite(address, session, (path) => {
    if (path === '/api/admin') return adminAnswer();
    if (path !== '/api/admin/totals') return undefined;
    return totals ? Response.json(totals) : new Response(null, { status: 500 });
  });
}

const admin = () => new Response(null, { status: 204 });
const notFound = () => Response.json({ error: 'not-found' }, { status: 404 });

const hasFocus = (name: string) =>
  waitFor(() => expect(screen.getByRole('heading', { level: 1, name })).toHaveFocus());

describe('the admin page', () => {
  it.each([adminHref, adminFeedbackHref, adminSupportHref])(
    'looks like an address that doesn’t exist to everyone else: %s',
    async (href) => {
      const whatShows = async (address: string) => {
        const { container, unmount } = openAdmin(address, notFound);
        await hasFocus('Page not found');
        await screen.findByRole('button', { name: 'Sign in' });
        const seen = {
          // The links in the menu and the footer say which page the message is about.
          page: container.innerHTML
            .replaceAll(feedbackHref(address), 'feedback')
            .replaceAll(supportHref(address), 'support'),
          title: document.title,
        };
        unmount();
        return seen;
      };

      expect(await whatShows(href)).toEqual(await whatShows('/#/nowhere'));
    },
  );

  it('opens for an admin', async () => {
    const { container } = openAdmin(adminHref, admin, signedIn);

    await hasFocus('Admin');
    expect(document.title).toBe('Admin · Debuggery');
    await expectNoAxeViolations(container);
  });

  it('can’t say who’s an admin while the API is down, so it offers to try again', async () => {
    openAdmin(adminHref, () => new Response(null, { status: 500 }));

    expect(
      await screen.findByRole('heading', { name: 'This page didn’t load' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });

  it('closes when the admin signs out on it', async () => {
    const user = userEvent.setup();
    openAdmin(adminHref, admin, signedIn);
    await screen.findByRole('heading', { level: 1, name: 'Admin' });
    await user.click(await screen.findByRole('button', { name: /mira-dev/ }));
    await user.click(screen.getByRole('button', { name: 'Sign out', hidden: true }));

    await hasFocus('Page not found');
  });

  it('has the test of the map, which says so when there’s nothing to time', async () => {
    const user = userEvent.setup();
    const { container } = openAdmin(adminHref, admin, signedIn);
    await hasFocus('Admin');
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    try {
      await user.click(screen.getByRole('button', { name: 'Test the map' }));
      expect(screen.getByText('Testing…')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(12_000));
      expect(screen.getByText(/couldn’t draw the map/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    await expectNoAxeViolations(container);
  });
});

describe('the totals in admin', () => {
  const cellsOf = (row: HTMLElement) =>
    [...row.querySelectorAll('th, td')].map(({ textContent }) => textContent);
  /** The rows of a table without its header, as the text of their cells. */
  const rowsOf = (name: string) =>
    within(screen.getByRole('table', { name })).getAllByRole('row').slice(1).map(cellsOf);

  async function openTotals(totals: Partial<AdminTotals>) {
    const site = openAdmin(adminHref, admin, signedIn, { ...noTotals, ...totals });
    await hasFocus('Admin');
    return site;
  }

  it('says how many accounts there are, how many are in use and when they signed up', async () => {
    const { container } = await openTotals({
      accounts: {
        total: 1284,
        usedIn7Days: 12,
        usedIn30Days: 40,
        signUps: [
          { day: '2026-12-28', count: 2 },
          { day: '2026-12-02', count: 1 },
        ],
      },
    });

    const accounts = screen.getByRole('region', { name: 'Accounts' });
    const figures = within(accounts)
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextElementSibling?.textContent]);
    expect(figures).toEqual([
      ['Accounts', '1,284'],
      ['Used in the last 7 days', '12'],
      ['Used in the last 30 days', '40'],
    ]);
    expect(rowsOf('Sign-ups by day')).toEqual([
      ['Dec 28, 2026', '2'],
      ['Dec 2, 2026', '1'],
    ]);
    await expectNoAxeViolations(container);
  });

  it('shows how often each thing was started and solved, with a link to it', async () => {
    const { container } = await openTotals({
      plays: [
        { item: 'cart-map-json', starts: 3, solves: 2 },
        { item: 'left-the-site', starts: 1200, solves: 0 },
      ],
    });

    expect(rowsOf('Plays')).toEqual([
      ['left-the-site No longer on the site', '1,200', '0', '0%'],
      ['The cart that emptied itself Bug Hunt', '3', '2', '67%'],
    ]);
    expect(screen.getByRole('link', { name: 'The cart that emptied itself' })).toHaveAttribute(
      'href',
      levelHref('cart-map-json'),
    );
    expect(screen.queryByRole('link', { name: 'left-the-site' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('lists what nobody has started, by section', async () => {
    const user = userEvent.setup();
    const { container } = await openTotals({
      plays: [{ item: 'cart-map-json', starts: 3, solves: 2 }],
    });

    await user.click(screen.getByText(/^\d+ that nobody has started$/));
    const bugs = screen.getByRole('list', { name: 'Bug Hunt' });
    expect(within(bugs).getByRole('link', { name: 'Paid in full, still overdue' })).toHaveAttribute(
      'href',
      levelHref('paid-in-full-floats'),
    );
    expect(
      within(bugs).queryByRole('link', { name: 'The cart that emptied itself' }),
    ).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows crashes with the page, the place in the code and the version of the site', async () => {
    const crash = {
      day: '2026-12-26',
      page: '/problems/chunk',
      version: '508654d0a1b2',
      place: 'index-iMhuVw8i.js:12:3456',
      name: 'TypeError',
      message: 'x is not a <b>function</b>',
      count: 12,
    };
    const { container } = await openTotals({
      crashes: [crash, { ...crash, page: '/', version: 'local', count: 1 }],
    });

    expect(rowsOf('Crashes by day')).toEqual([
      [
        'Dec 26, 2026',
        'TypeError: x is not a <b>function</b>',
        '/problems/chunk',
        'index-iMhuVw8i.js:12:3456',
        '508654d0a1b2',
        '12',
      ],
      [
        'Dec 26, 2026',
        'TypeError: x is not a <b>function</b>',
        'Home',
        'index-iMhuVw8i.js:12:3456',
        'local',
        '1',
      ],
    ]);
    expect(screen.getByRole('link', { name: '/problems/chunk' })).toHaveAttribute(
      'href',
      problemHref('chunk'),
    );
    await expectNoAxeViolations(container);
  });

  it('says so when nothing has been counted yet', async () => {
    const { container } = await openTotals({});

    expect(screen.getByText('Nobody signed up in the last 30 days.')).toBeInTheDocument();
    expect(screen.getByText('Nothing has been played yet.')).toBeInTheDocument();
    expect(screen.getByText('No crashes in the last 90 days.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says what the numbers can’t tell', async () => {
    await openTotals({});

    const note = (section: string, text: RegExp) =>
      expect(within(screen.getByRole('region', { name: section })).getByText(text)).toBeVisible();
    note('Accounts', /deleted account disappears/);
    note('Plays', /two browsers counts twice/);
    note('Crashes', /deleted after 90 days/);
  });

  it('says so when there are more crashes than it shows', async () => {
    const crashes = Array.from({ length: maxCrashesShown }, (_, line) => ({
      day: '2026-12-26',
      page: '/learn',
      version: 'local',
      place: `index.js:${line}:1`,
      name: 'TypeError',
      message: 'x is not a function',
      count: 1,
    }));
    await openTotals({ crashes });
    expect(screen.getByText(/Only the newest 100 are here\.$/)).toBeInTheDocument();
    cleanup();

    await openTotals({ crashes: crashes.slice(1) });
    expect(screen.queryByText(/Only the newest/)).not.toBeInTheDocument();
  });

  it('shows the heading of admin while the totals are on their way', async () => {
    const { container } = openSite(adminHref, signedIn, (path) => {
      if (path === '/api/admin') return admin();
      return path === '/api/admin/totals' ? new Promise<Response>(() => undefined) : undefined;
    });

    expect(await screen.findByRole('heading', { level: 1, name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('offers to try again when the totals don’t arrive', async () => {
    openAdmin(adminHref, admin, signedIn, null);

    expect(
      await screen.findByRole('heading', { name: 'This page didn’t load' }),
    ).toBeInTheDocument();
  });
});
