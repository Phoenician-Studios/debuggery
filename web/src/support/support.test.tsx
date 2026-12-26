// @vitest-environment jsdom
import { cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { supportHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { openSite, signedOut } from '../test/openSite.tsx';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await import('./SupportScreen.tsx');
  await import('../visitor-feedback/FeedbackScreen.tsx');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  goTo('');
});

const saved = () => Response.json({ number: 'K7M2-9QXP' }, { status: 201 });
const refusal = (status: number, error: string) => () => Response.json({ error }, { status });

/** The support form, and what the API says when a ticket is sent. */
async function openForm(
  from = '/#/learn/java',
  answer: () => Response | Promise<Response> = saved,
) {
  const receive = vi.fn<(ticket: unknown) => Response | Promise<Response>>(answer);
  const site = openSite(supportHref(from), signedOut, (path, body) =>
    path === '/api/support-tickets' ? receive(body) : undefined,
  );
  await waitFor(() =>
    expect(screen.getByRole('heading', { level: 1, name: 'Support' })).toHaveFocus(),
  );
  return { ...site, receive };
}

const emailBox = () => screen.getByRole('textbox', { name: 'Your email address' });
const messageBox = () => screen.getByRole('textbox', { name: 'How can we help?' });
const sendButton = () => screen.getByRole('button', { name: 'Send ticket' });

describe('the support form', () => {
  it('sends a ticket without an account, and shows its number and where the answer goes', async () => {
    const user = userEvent.setup();
    const { container, receive } = await openForm();
    expect(document.title).toBe('Support · Debuggery');
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.type(emailBox(), ' sam@example.com ');
    await user.type(messageBox(), 'My progress is gone ');
    await user.click(sendButton());

    const heading = await screen.findByRole('heading', { name: 'We’ve got your ticket' });
    expect(heading).toHaveFocus();
    expect(receive).toHaveBeenCalledExactlyOnceWith({
      email: 'sam@example.com',
      message: 'My progress is gone',
      page: '/learn/java',
    });
    expect(screen.getByText('K7M2-9QXP')).toBeInTheDocument();
    expect(screen.getByText('sam@example.com')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['no address', '', 'Hi', 'Write your email address, such as sam@example.com.', emailBox],
    [
      'half an address',
      'sam@',
      'Hi',
      'Write your email address, such as sam@example.com.',
      emailBox,
    ],
    ['no message', 'sam@example.com', '  ', 'Write a few words first.', messageBox],
  ])('asks for what’s missing with %s', async (_what, email, message, problem, box) => {
    const user = userEvent.setup();
    const { container, receive } = await openForm();
    if (email) await user.type(emailBox(), email);
    if (message) await user.type(messageBox(), message);
    await user.click(sendButton());

    expect(box()).toHaveFocus();
    expect(box()).toBeInvalid();
    expect(box()).toHaveAccessibleDescription(expect.stringContaining(problem));
    expect(receive).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);

    // It stops complaining as soon as somebody starts fixing it.
    await user.type(box(), 'a');
    expect(box()).toHaveAttribute('aria-invalid', 'false');
    expect(screen.queryByText(problem)).not.toBeInTheDocument();
  });

  it.each([
    ['somebody on the network sent a lot', refusal(429, 'too-many'), /Wait a minute/],
    ['the site has had enough for today', refusal(429, 'full-today'), /try again tomorrow/],
    ['the server fails', refusal(500, 'internal'), /That didn’t send/],
    ['something else answers', () => new Response('<html>'), /That didn’t send/],
    ['there is no connection', () => Promise.reject(new TypeError('offline')), /That didn’t send/],
  ])('keeps what was written when %s', async (_when, answer, problem) => {
    const user = userEvent.setup();
    const { container } = await openForm('/#/learn/java', answer);
    await user.type(emailBox(), 'sam@example.com');
    await user.type(messageBox(), 'Hi');
    await user.click(sendButton());

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(problem));
    expect(emailBox()).toHaveValue('sam@example.com');
    expect(messageBox()).toHaveValue('Hi');
    await expectNoAxeViolations(container);
  });

  it('sends once, and stays as it was until the answer comes', async () => {
    const user = userEvent.setup();
    let answer: (response: Response) => void = () => undefined;
    const { container, receive } = await openForm(
      '/#/learn/java',
      () => new Promise((resolve) => (answer = resolve)),
    );
    await user.type(emailBox(), 'sam@example.com');
    await user.type(messageBox(), 'Hi');
    await user.click(sendButton());

    await user.click(screen.getByRole('button', { name: 'Sending…' }));
    await user.type(emailBox(), 'x');
    await user.type(messageBox(), ' there');
    await user.click(screen.getByRole('button', { name: 'Leave the page out' }));
    expect(emailBox()).toHaveValue('sam@example.com');
    expect(messageBox()).toHaveValue('Hi');
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    answer(saved());
    await screen.findByRole('heading', { name: 'We’ve got your ticket' });
    expect(receive).toHaveBeenCalledTimes(1);
  });

  it('leaves the page out when asked', async () => {
    const user = userEvent.setup();
    const { receive } = await openForm();
    await user.type(emailBox(), 'sam@example.com');
    await user.click(screen.getByRole('button', { name: 'Leave the page out' }));
    expect(messageBox()).toHaveFocus();

    await user.keyboard('Hi');
    await user.click(sendButton());
    await screen.findByRole('heading', { name: 'We’ve got your ticket' });
    expect(receive).toHaveBeenCalledWith(expect.objectContaining({ page: null }));
  });

  it('goes back to what was written when the address was wrong', async () => {
    const user = userEvent.setup();
    const { receive } = await openForm();
    await user.type(emailBox(), 'sam@exmaple.com');
    await user.type(messageBox(), 'My progress is gone');
    await user.click(sendButton());
    await user.click(await screen.findByRole('button', { name: 'Send it with another address' }));

    expect(emailBox()).toHaveFocus();
    expect(messageBox()).toHaveValue('My progress is gone');
    await user.clear(emailBox());
    await user.type(emailBox(), 'sam@example.com');
    await user.click(sendButton());

    expect(await screen.findByText('sam@example.com')).toBeInTheDocument();
    expect(receive).toHaveBeenLastCalledWith({
      email: 'sam@example.com',
      message: 'My progress is gone',
      page: '/learn/java',
    });
  });

  it('leads to the feedback form and back, and keeps the page', async () => {
    const user = userEvent.setup();
    await openForm();
    await user.click(
      within(screen.getByRole('article')).getByRole('link', { name: 'send feedback' }),
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Feedback' })).toHaveFocus();
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'send a support ticket' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Support' })).toHaveFocus();
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
  });
});
