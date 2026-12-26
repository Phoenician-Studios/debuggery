// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { mira } from '../test/mira.ts';
import AccountScreen from './AccountScreen.tsx';

type ScreenAccount = ComponentProps<typeof AccountScreen>['account'];

const signedOut: ScreenAccount = {
  session: { signInWith: ['github'], player: null },
  saveStatus: 'saved',
  saveProfile: async () => true,
  signOut: async () => true,
  signOutEverywhere: async () => true,
  deleteAccount: async () => true,
};
const signedIn: ScreenAccount = { ...signedOut, session: { signInWith: ['github'], player: mira } };

afterEach(cleanup);

describe('AccountScreen', () => {
  it('says who is signed in, how, since when and what is saved', async () => {
    const { container } = render(<AccountScreen account={signedIn} />);

    expect(screen.getByRole('heading', { name: 'Account' })).toHaveFocus();
    const card = screen.getByText('Signed in as').closest('p');
    expect(card).toHaveTextContent(/^Signed in as mira-dev/);
    expect(screen.getByText('Signed in with GitHub. Joined in December 2026.')).toBeInTheDocument();
    expect(screen.getByText(/^Your progress is saved\./)).toBeInTheDocument();
    expect(screen.getByText(/sign out first, then/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says which account it is when the player goes by another name', () => {
    const player = { ...mira, chosenName: 'Mira' };
    render(
      <AccountScreen account={{ ...signedIn, session: { signInWith: ['github'], player } }} />,
    );
    const card = screen.getByText('Signed in as').closest('p');
    expect(card).toHaveTextContent(/^Signed in as Mira/);
    expect(card).toHaveTextContent('Signed in with GitHub as mira-dev. Joined in December 2026.');
  });

  it('names Google for somebody who signed in with it', () => {
    const player = { ...mira, provider: 'google' } as const;
    render(
      <AccountScreen account={{ ...signedIn, session: { signInWith: ['google'], player } }} />,
    );
    expect(screen.getByText(/^Signed in with Google\./)).toBeInTheDocument();
  });

  it('signs out by offering to sign in again', async () => {
    const user = userEvent.setup();
    const signOut = vi.fn(async () => true);
    const { container, rerender } = render(<AccountScreen account={{ ...signedIn, signOut }} />);
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    rerender(<AccountScreen account={signedOut} />);

    // Only screen readers get this. Everybody else sees the page change.
    const status = await screen.findByText('You’re signed out.');
    expect(status).toHaveClass('visually-hidden');
    expect(status).toHaveFocus();
    expect(signOut).toHaveBeenCalledOnce();
    expect(screen.queryByText('mira-dev')).not.toBeInTheDocument();
    expect(screen.getByText(/^An account saves your progress/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says when signing out fails, and lets the player try again', async () => {
    const user = userEvent.setup();
    render(<AccountScreen account={{ ...signedIn, signOut: async () => false }} />);
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByText(/^Signing out didn’t work\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('signs out everywhere', async () => {
    const user = userEvent.setup();
    const signOutEverywhere = vi.fn(async () => true);
    const { container, rerender } = render(
      <AccountScreen account={{ ...signedIn, signOutEverywhere }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Sign out everywhere' }));
    rerender(<AccountScreen account={signedOut} />);

    const message = await screen.findByText(/^You’re signed out everywhere\./);
    expect(message).not.toHaveClass('visually-hidden');
    expect(message).toHaveFocus();
    expect(signOutEverywhere).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Sign out everywhere' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('deletes the account once the player confirms', async () => {
    const user = userEvent.setup();
    const deleteAccount = vi.fn(async () => true);
    const { container, rerender } = render(
      <AccountScreen account={{ ...signedIn, deleteAccount }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete your account?' });
    expect(dialog).toHaveTextContent(/deletes your saved progress, your name and your avatar/);
    expect(deleteAccount).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    rerender(<AccountScreen account={signedOut} />);
    const message = await screen.findByText(/^Your account is deleted\./);
    expect(message).toBeVisible();
    expect(message).not.toHaveClass('visually-hidden');
    expect(message).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete my account' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('deletes nothing when the player backs out', async () => {
    const user = userEvent.setup();
    const deleteAccount = vi.fn(async () => true);
    render(<AccountScreen account={{ ...signedIn, deleteAccount }} />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Keep my account' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('says so when deleting fails', async () => {
    const user = userEvent.setup();
    render(<AccountScreen account={{ ...signedIn, deleteAccount: async () => false }} />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    const message = await screen.findByText(/^We couldn’t delete your account\./);
    expect(message).toBeVisible();
    expect(message).not.toHaveClass('visually-hidden');
    expect(message).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeInTheDocument();
  });

  it.each<[string, ScreenAccount['session'], RegExp]>([
    ['somebody can sign in', { signInWith: ['github'], player: null }, /^An account saves/],
    ['nobody can sign in', { signInWith: [], player: null }, /^Nobody can sign in on this site\./],
    ['the API hasn’t answered', null, /^Looking up your account/],
  ])('explains itself signed out, when %s', async (_, session, text) => {
    const { container } = render(<AccountScreen account={{ ...signedOut, session }} />);

    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete my account' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'On a shared computer' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
