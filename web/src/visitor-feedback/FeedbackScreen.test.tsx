// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import FeedbackScreen from './FeedbackScreen.tsx';

let api: ReturnType<typeof vi.fn<typeof fetch>>;

beforeEach(() => {
  api = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', api);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const messageBox = () => screen.getByRole('textbox', { name: 'Your message' });
const sendButton = () => screen.getByRole('button', { name: 'Send feedback' });
const sent = () => JSON.parse(String(api.mock.calls[0]?.[1]?.body));

describe('FeedbackScreen', () => {
  it('sends the message with the page it is about, and says thanks', async () => {
    const user = userEvent.setup();
    const { container } = render(<FeedbackScreen page="/learn/java" />);
    expect(screen.getByRole('heading', { name: 'Feedback' })).toHaveFocus();
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('radio', { name: 'I have an idea' }));
    await user.type(messageBox(), '  Add Go  ');
    await user.click(sendButton());

    const heading = await screen.findByRole('heading', { name: /^Thanks/ });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(sent()).toEqual({ kind: 'idea', message: 'Add Go', page: '/learn/java' });
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Send something else' }));
    expect(messageBox()).toHaveValue('');
  });

  it('leaves the page out when asked', async () => {
    const user = userEvent.setup();
    render(<FeedbackScreen page="/learn/java" />);
    await user.click(screen.getByRole('button', { name: 'Leave the page out' }));
    expect(messageBox()).toHaveFocus();
    expect(screen.queryByText('/learn/java')).not.toBeInTheDocument();

    await user.keyboard('Hi');
    await user.click(sendButton());
    await screen.findByRole('heading', { name: /^Thanks/ });
    expect(sent()).toEqual({ kind: 'bug', message: 'Hi', page: null });
  });

  it.each([
    ['/learn/java', '/#/learn/java'],
    ['/dsa/hash-map', '/dsa/hash-map'],
    ['/lessons/closures', '/lessons/closures'],
    ['/labs/ticket-sale', '/labs/ticket-sale'],
    ['/bug-hunt/coupon-regex-global', '/#/bug-hunt/every-other-coupon'],
  ])('leads back to %s', (page, href) => {
    render(<FeedbackScreen page={page} />);
    expect(screen.getByRole('link', { name: '← Back to where you were' })).toHaveAttribute(
      'href',
      href,
    );
  });

  it('asks for a message instead of sending an empty one', async () => {
    const user = userEvent.setup();
    const { container } = render(<FeedbackScreen page={null} />);
    await user.type(messageBox(), '   ');
    await user.click(sendButton());

    expect(screen.getByRole('alert')).toHaveTextContent('Write a few words first.');
    expect(messageBox()).toHaveFocus();
    expect(api).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['the site has had enough', async () => new Response(null, { status: 429 }), /try later/],
    ['the server fails', async () => new Response(null, { status: 500 }), /didn’t send/],
    ['there is no connection', () => Promise.reject(new TypeError('offline')), /didn’t send/],
  ])('keeps the message when %s', async (_when, answer, problem) => {
    const user = userEvent.setup();
    api.mockImplementation(answer);
    const { container } = render(<FeedbackScreen page={null} />);
    await user.type(messageBox(), 'Hi');
    await user.click(sendButton());

    expect(await screen.findByText(problem)).toBeInTheDocument();
    expect(messageBox()).toHaveValue('Hi');
    await expectNoAxeViolations(container);
  });

  it('sends once, however often the button is pressed', async () => {
    const user = userEvent.setup();
    let answer: (response: Response) => void = () => undefined;
    api.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    render(<FeedbackScreen page={null} />);
    await user.type(messageBox(), 'Hi');
    await user.click(sendButton());
    await user.click(screen.getByRole('button', { name: 'Sending…' }));
    answer(new Response(null, { status: 204 }));

    await screen.findByRole('heading', { name: /^Thanks/ });
    expect(api).toHaveBeenCalledTimes(1);
  });

  it('stays as it was sent until the answer comes, then can be changed again', async () => {
    const user = userEvent.setup();
    let answer: (response: Response) => void = () => undefined;
    api.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { container } = render(<FeedbackScreen page="/learn/java" />);
    await user.type(messageBox(), 'Hi');
    await user.click(sendButton());

    await user.type(messageBox(), ' there');
    await user.click(screen.getByRole('radio', { name: 'I have an idea' }));
    await user.click(screen.getByRole('button', { name: 'Leave the page out' }));
    expect(messageBox()).toHaveValue('Hi');
    expect(screen.getByRole('radio', { name: 'Something’s broken' })).toBeChecked();
    expect(screen.getByText('/learn/java')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    answer(new Response(null, { status: 500 }));
    await screen.findByText(/didn’t send/);
    await user.type(messageBox(), ' there');
    expect(messageBox()).toHaveValue('Hi there');
  });
});
