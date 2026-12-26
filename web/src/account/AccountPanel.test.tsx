// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { AccountPanel } from './AccountPanel.tsx';
import { currentAddress } from '../bug-hunt/useHashRoute.ts';

type PanelAccount = Parameters<typeof AccountPanel>[0]['account'];

const signedOut: PanelAccount = {
  session: { signInWith: ['github'], player: null },
  saveStatus: 'saved',
  signOut: async () => true,
};
const signedIn: PanelAccount = {
  ...signedOut,
  session: {
    signInWith: ['github'],
    player: { id: 42, username: 'mira-dev', signedUpAt: '2026-12-01' },
  },
};

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

describe('AccountPanel', () => {
  it('offers to sign in with a form that posts to the API', async () => {
    const { container } = render(<AccountPanel account={signedOut} />);

    const button = screen.getByRole('button', { name: 'Sign in with GitHub' });
    expect(button).toHaveAttribute('formaction', '/api/sign-in');
    expect(button.closest('form')).toHaveAttribute('method', 'post');
    expect(screen.queryByRole('button', { name: /Google/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'What we store' })).toHaveAttribute(
      'href',
      '/#/privacy',
    );
    await expectNoAxeViolations(container);
  });

  it('offers Google as well on a site that has it', async () => {
    const { container } = render(
      <AccountPanel
        account={{ ...signedOut, session: { signInWith: ['github', 'google'], player: null } }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Sign in with GitHub' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toHaveAttribute(
      'formaction',
      '/api/sign-in/google',
    );
    await expectNoAxeViolations(container);
  });

  it.each([
    ['is not set up', { signInWith: [], player: null }],
    ['has not answered', null],
  ])('shows no button when the API %s', async (_, session) => {
    const { container } = render(<AccountPanel account={{ ...signedOut, session }} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['saving', /Saving your progress…/],
    ['saved', /Your progress is saved\./],
    ['waiting', /isn’t saved to your account yet/],
  ] as const)('shows who is signed in while %s', async (saveStatus, text) => {
    const { container } = render(<AccountPanel account={{ ...signedIn, saveStatus }} />);

    expect(screen.getByText('mira-dev')).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('signs out by going back to the buttons for signing in', async () => {
    const signOut = vi.fn(async () => true);
    const { rerender } = render(<AccountPanel account={{ ...signedIn, signOut }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    rerender(<AccountPanel account={signedOut} />);

    // Only screen readers get this. Everybody else sees the name go.
    const status = await screen.findByText('You’re signed out.');
    expect(status).toHaveClass('visually-hidden');
    expect(status).toHaveFocus();
    expect(signOut).toHaveBeenCalledOnce();
  });

  it('says so when signing out fails', async () => {
    render(<AccountPanel account={{ ...signedIn, signOut: async () => false }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByText(/Signing out didn’t work/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('explains a cancelled sign-in once, then tidies the address', async () => {
    window.history.replaceState(null, '', '/?sign-in=cancelled#/');
    const { container } = render(<AccountPanel account={signedOut} />);

    expect(screen.getByRole('status')).toHaveTextContent('You cancelled signing in.');
    expect(window.location.search).toBe('');
    expect(currentAddress()).toBe('/#/');
    await expectNoAxeViolations(container);
  });
});
