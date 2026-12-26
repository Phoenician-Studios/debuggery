// @vitest-environment jsdom
import { cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { maxFeedbackShown, type FeedbackMessage } from '../../../shared/adminFeedback.ts';
import { adminFeedbackHref, adminHref, problemHref } from '../addresses/hrefs.ts';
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

const brokenButton: FeedbackMessage = {
  id: 'broken-button',
  kind: 'bug',
  message: 'The Run button does nothing.\nSee <a href="https://example.com">this</a>.',
  page: '/problems/chunk',
  sentAt: '2026-12-26T12:00:00.000Z',
  isHandled: false,
};
const moreSql: FeedbackMessage = {
  id: 'more-sql',
  kind: 'idea',
  message: 'More SQL, please.',
  page: null,
  sentAt: '2026-12-20T12:00:00.000Z',
  isHandled: false,
};

const saved = () => new Response(null, { status: 204 });

/** The inbox with these messages, and an API that gives `markAnswer` when one is marked. */
async function openInbox(
  messages: FeedbackMessage[],
  markAnswer: (mark: unknown) => Response = saved,
) {
  const site = openSite(adminFeedbackHref, signedIn, (path, body) => {
    if (path === '/api/admin') return new Response(null, { status: 204 });
    if (path === '/api/admin/feedback/handled') return markAnswer(body);
    return path === '/api/admin/feedback' ? Response.json({ messages }) : undefined;
  });
  await waitFor(() =>
    expect(screen.getByRole('heading', { level: 1, name: 'Feedback' })).toHaveFocus(),
  );
  return site;
}

const kindsShown = () =>
  screen
    .queryAllByRole('article')
    .map((article) => within(article).getByRole('heading', { level: 2 }).textContent);
const messageCalled = (kind: string) => within(screen.getByRole('article', { name: kind }));

describe('feedback in admin', () => {
  it('lists the messages with the date, the kind, the page and when they go', async () => {
    const { container } = await openInbox([brokenButton, moreSql]);

    expect(document.title).toBe('Feedback · Admin · Debuggery');
    expect(kindsShown()).toEqual(['Something’s broken', 'I have an idea']);
    const message = messageCalled('Something’s broken');
    expect(message.getByText('Dec 26, 2026')).toBeInTheDocument();
    expect(message.getByText('Deleted after Mar 26, 2027')).toBeInTheDocument();
    expect(message.getByRole('link', { name: '/problems/chunk' })).toHaveAttribute(
      'href',
      problemHref('chunk'),
    );
    await expectNoAxeViolations(container);
  });

  it('shows what somebody wrote as text, so links and code in it do nothing', async () => {
    await openInbox([brokenButton]);

    const message = messageCalled('Something’s broken');
    expect(message.getByLabelText('Message')).toHaveTextContent(
      'The Run button does nothing. See <a href="https://example.com">this</a>.',
    );
    expect(message.getAllByRole('link')).toHaveLength(1);
  });

  it('hides what’s been handled until somebody asks for it', async () => {
    const user = userEvent.setup();
    const { container } = await openInbox([{ ...brokenButton, isHandled: true }, moreSql]);
    expect(kindsShown()).toEqual(['I have an idea']);

    await user.click(screen.getByRole('checkbox', { name: 'Show handled messages (1)' }));

    expect(kindsShown()).toEqual(['Something’s broken', 'I have an idea']);
    expect(messageCalled('Something’s broken').getByText('Handled')).toBeInTheDocument();
    expect(messageCalled('I have an idea').queryByText('Handled')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('marks a message as handled, and goes on to the next one', async () => {
    const user = userEvent.setup();
    const mark = vi.fn(saved);
    await openInbox([brokenButton, moreSql], mark);

    await user.click(
      messageCalled('Something’s broken').getByRole('button', { name: 'Mark as handled' }),
    );

    expect(mark).toHaveBeenCalledExactlyOnceWith({ id: 'broken-button', isHandled: true });
    expect(await screen.findByText('Marked as handled.')).toBeInTheDocument();
    expect(kindsShown()).toEqual(['I have an idea']);
    expect(screen.getByRole('heading', { name: 'I have an idea' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Mark as handled' }));

    expect(await screen.findByText('Nothing new to read.')).toHaveFocus();
  });

  it('unmarks a message', async () => {
    const user = userEvent.setup();
    const mark = vi.fn(saved);
    await openInbox([{ ...brokenButton, isHandled: true }], mark);

    await user.click(screen.getByRole('checkbox', { name: 'Show handled messages (1)' }));
    await user.click(screen.getByRole('button', { name: 'Mark as not handled' }));

    expect(mark).toHaveBeenCalledExactlyOnceWith({ id: 'broken-button', isHandled: false });
    // It stays where it was, and so does the focus.
    expect(await screen.findByRole('button', { name: 'Mark as handled' })).toHaveFocus();
    expect(screen.getByText('Marked as not handled.')).toBeInTheDocument();
  });

  it('keeps a message where it is when the mark doesn’t save', async () => {
    const user = userEvent.setup();
    await openInbox([brokenButton], () => new Response(null, { status: 500 }));

    await user.click(screen.getByRole('button', { name: 'Mark as handled' }));

    expect(
      await screen.findByText('That didn’t save. Reload the page and try again.'),
    ).toBeInTheDocument();
    expect(kindsShown()).toEqual(['Something’s broken']);
    expect(screen.getByRole('button', { name: 'Mark as handled' })).toHaveFocus();
  });

  it('copies a message as a draft for a ticket', async () => {
    const user = userEvent.setup();
    await openInbox([brokenButton, moreSql]);

    await user.click(
      messageCalled('I have an idea').getByRole('button', { name: 'Copy as a ticket' }),
    );

    expect(await screen.findByText(/^Copied\./)).toBeInTheDocument();
    const draft = await navigator.clipboard.readText();
    expect(draft).toContain('\n> More SQL, please.\n');
    expect(draft).toContain('**Acceptance criteria**');
  });

  it('says so when there’s nothing to read', async () => {
    const { container } = await openInbox([]);

    expect(screen.getByText('Nothing new to read.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says so when there are more messages than it shows', async () => {
    const open = Array.from({ length: maxFeedbackShown }, (_, count) => ({
      ...moreSql,
      id: `idea-${count}`,
    }));
    await openInbox(open);
    expect(screen.getByText(/^Only the newest 200 are here/)).toBeInTheDocument();
    cleanup();

    await openInbox(open.slice(1));
    expect(screen.queryByText(/^Only the newest/)).not.toBeInTheDocument();
  });

  it('is one click away from the totals', async () => {
    await openInbox([]);

    const nav = within(screen.getByRole('navigation', { name: 'Admin' }));
    expect(nav.getByRole('link', { name: 'Totals' })).toHaveAttribute('href', adminHref);
    expect(nav.getByRole('link', { name: 'Feedback' })).toHaveAttribute('aria-current', 'page');
  });

  it('looks like an address that doesn’t exist to anyone but an admin', async () => {
    const asked: string[] = [];
    openSite(adminFeedbackHref, signedIn, (path) => {
      asked.push(path);
      return path.startsWith('/api/admin') ? new Response(null, { status: 404 }) : undefined;
    });

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(asked).not.toContain('/api/admin/feedback');
  });

  it('offers to try again when the messages don’t arrive', async () => {
    openSite(adminFeedbackHref, signedIn, (path) =>
      path.startsWith('/api/admin')
        ? new Response(null, { status: path === '/api/admin' ? 204 : 500 })
        : undefined,
    );

    expect(
      await screen.findByRole('heading', { name: 'This page didn’t load' }),
    ).toBeInTheDocument();
  });

  it('shows its heading while the messages are on their way', async () => {
    const { container } = openSite(adminFeedbackHref, signedIn, (path) => {
      if (path === '/api/admin') return new Response(null, { status: 204 });
      return path.startsWith('/api/admin') ? new Promise<Response>(() => undefined) : undefined;
    });

    expect(await screen.findByRole('heading', { level: 1, name: 'Feedback' })).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
