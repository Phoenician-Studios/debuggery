// @vitest-environment jsdom
import { cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { maxTicketsShown, type SavedTicket } from '../../../shared/adminSupportTickets.ts';
import { adminFeedbackHref, adminSupportHref, problemHref } from '../addresses/hrefs.ts';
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

const lostProgress: SavedTicket = {
  number: 'K7M2-9QXP',
  email: 'sam@example.com',
  message: 'My progress is gone.\nSee <a href="https://example.com">this</a>.',
  page: '/problems/chunk',
  state: 'open',
  sentAt: '2026-12-26T12:00:00.000Z',
  lastMessageAt: '2026-12-28T12:00:00.000Z',
};
const cannotSignIn: SavedTicket = {
  ...lostProgress,
  number: '3F8D-W0AT',
  email: 'mo@example.com',
  message: 'I can’t sign in.',
  page: null,
};

const saved = () => new Response(null, { status: 204 });

/** The inbox with these tickets, and an API that gives `answer` when one changes. */
async function openInbox(tickets: SavedTicket[], answer: (change: unknown) => Response = saved) {
  const site = openSite(adminSupportHref, signedIn, (path, body) => {
    if (path === '/api/admin') return new Response(null, { status: 204 });
    if (path === '/api/admin/support-tickets/state') return answer(body);
    return path === '/api/admin/support-tickets' ? Response.json({ tickets }) : undefined;
  });
  await waitFor(() =>
    expect(screen.getByRole('heading', { level: 1, name: 'Support tickets' })).toHaveFocus(),
  );
  return site;
}

const numbersShown = () =>
  screen
    .queryAllByRole('article')
    .map((article) => within(article).getByRole('heading', { level: 2 }).textContent);
const ticketCalled = (number: string) => within(screen.getByRole('article', { name: number }));

describe('support tickets in admin', () => {
  it('lists each one with the address, the page, the state and when it goes', async () => {
    const { container } = await openInbox([lostProgress, cannotSignIn]);

    expect(document.title).toBe('Support tickets · Admin · Debuggery');
    expect(numbersShown()).toEqual(['K7M2-9QXP', '3F8D-W0AT']);
    const ticket = ticketCalled('K7M2-9QXP');
    expect(ticket.getByText('Open')).toBeInTheDocument();
    expect(ticket.getByText('Dec 26, 2026')).toBeInTheDocument();
    expect(ticket.getByText('sam@example.com')).toBeInTheDocument();
    // Counted from the last message, two days after the first.
    expect(ticket.getByText('Deleted after Mar 28, 2027')).toBeInTheDocument();
    // The address and the message are text, so the page is the only link.
    expect(ticket.getByText(/^My progress is gone\./)).toHaveTextContent(
      'See <a href="https://example.com">this</a>.',
    );
    expect(ticket.getAllByRole('link')).toEqual([
      ticket.getByRole('link', { name: '/problems/chunk' }),
    ]);
    expect(ticket.getByRole('link')).toHaveAttribute('href', problemHref('chunk'));
    expect(screen.getByText(/An address doesn’t prove who owns an account/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('moves a ticket on, and the focus to the next one', async () => {
    const user = userEvent.setup();
    const change = vi.fn(saved);
    await openInbox([lostProgress, cannotSignIn], change);

    await user.click(ticketCalled('K7M2-9QXP').getByRole('button', { name: 'Mark as answered' }));
    expect(change).toHaveBeenLastCalledWith({ number: 'K7M2-9QXP', state: 'answered' });
    expect(await screen.findByText('Marked as answered.')).toBeInTheDocument();
    expect(numbersShown()).toEqual(['3F8D-W0AT']);
    expect(screen.getByRole('heading', { name: '3F8D-W0AT' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Mark as closed' }));
    expect(change).toHaveBeenLastCalledWith({ number: '3F8D-W0AT', state: 'closed' });
    expect(await screen.findByText('Nothing new to read.')).toHaveFocus();
  });

  it('shows the answered and closed ones when asked, and can open them again', async () => {
    const user = userEvent.setup();
    const change = vi.fn(saved);
    const { container } = await openInbox(
      [
        { ...lostProgress, state: 'answered' },
        { ...cannotSignIn, state: 'closed' },
      ],
      change,
    );
    expect(numbersShown()).toEqual([]);

    await user.click(
      screen.getByRole('checkbox', { name: 'Show answered and closed tickets (2)' }),
    );
    expect(ticketCalled('K7M2-9QXP').getByText('Answered')).toBeInTheDocument();
    expect(ticketCalled('3F8D-W0AT').getByText('Closed')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(ticketCalled('3F8D-W0AT').getByRole('button', { name: 'Mark as open' }));
    expect(change).toHaveBeenCalledExactlyOnceWith({ number: '3F8D-W0AT', state: 'open' });
    expect(await ticketCalled('3F8D-W0AT').findByText('Open')).toBeInTheDocument();
  });

  it('keeps a ticket as it was when the change doesn’t save', async () => {
    const user = userEvent.setup();
    await openInbox([lostProgress], () => new Response(null, { status: 500 }));

    await user.click(screen.getByRole('button', { name: 'Mark as closed' }));

    expect(
      await screen.findByText('That didn’t save. Reload the page and try again.'),
    ).toBeInTheDocument();
    expect(ticketCalled('K7M2-9QXP').getByText('Open')).toBeInTheDocument();
  });

  it('says so when there are more tickets than it shows', async () => {
    await openInbox(
      Array.from({ length: maxTicketsShown }, (_, count) => ({
        ...cannotSignIn,
        number: `ticket ${count}`,
      })),
    );

    expect(screen.getByText(/^Only the newest 200 are here/)).toBeInTheDocument();
  });

  it('is beside the feedback', async () => {
    await openInbox([]);

    const nav = within(screen.getByRole('navigation', { name: 'Admin' }));
    expect(nav.getByRole('link', { name: 'Support' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'Feedback' })).toHaveAttribute('href', adminFeedbackHref);
  });
});
