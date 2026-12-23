// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { AccountPanel } from './AccountPanel.tsx';

const signedOut = { signInAvailable: true, player: null };
const signedIn = { signInAvailable: true, player: { username: 'mira-dev' } };

let api: ReturnType<typeof vi.fn<typeof fetch>>;

beforeEach(() => {
  api = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', api);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('AccountPanel', () => {
  it('offers to sign in with a form that posts to the API', async () => {
    api.mockResolvedValue(Response.json(signedOut));
    const { container } = render(<AccountPanel />);

    const button = await screen.findByRole('button', { name: 'Sign in with GitHub' });
    expect(button.closest('form')).toHaveAttribute('action', '/api/sign-in');
    expect(button.closest('form')).toHaveAttribute('method', 'post');
    await expectNoAxeViolations(container);
  });

  it.each([
    ['is not set up', async () => Response.json({ signInAvailable: false, player: null })],
    ['is down', async () => new Response('', { status: 500 })],
    ['cannot be reached', async () => Promise.reject(new Error('offline'))],
    ['answers with a page', async () => new Response('<!doctype html>')],
  ])('shows no button when the API %s', async (_, answer) => {
    api.mockImplementation(answer);
    const { container } = render(<AccountPanel />);

    // Lets the answer arrive and be dealt with before looking.
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(api).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows who is signed in, and signs them out', async () => {
    api.mockResolvedValueOnce(Response.json(signedIn));
    const { container } = render(<AccountPanel />);
    const signOut = await screen.findByRole('button', { name: 'Sign out' });
    expect(screen.getByText('mira-dev')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    api.mockResolvedValueOnce(new Response(null, { status: 204 }));
    fireEvent.click(signOut);

    expect(await screen.findByText('You’re signed out.')).toHaveFocus();
    expect(api).toHaveBeenLastCalledWith('/api/sign-out', { method: 'POST' });
    expect(screen.getByRole('button', { name: 'Sign in with GitHub' })).toBeInTheDocument();
  });

  it('keeps the player signed in, and says so, when signing out fails', async () => {
    api.mockResolvedValueOnce(Response.json(signedIn));
    render(<AccountPanel />);
    const signOut = await screen.findByRole('button', { name: 'Sign out' });

    api.mockRejectedValueOnce(new Error('offline'));
    fireEvent.click(signOut);

    expect(await screen.findByText(/Signing out didn’t work/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('explains a cancelled sign-in once, then tidies the address', async () => {
    window.history.replaceState(null, '', '/?sign-in=cancelled#/');
    api.mockResolvedValue(Response.json(signedOut));
    const { container } = render(<AccountPanel />);

    expect(screen.getByRole('status')).toHaveTextContent('You cancelled signing in.');
    expect(window.location.search).toBe('');
    expect(window.location.hash).toBe('#/');
    await screen.findByRole('button', { name: 'Sign in with GitHub' });
    await expectNoAxeViolations(container);
  });
});
