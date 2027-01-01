// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { saveLanguage } from '../languages/savedLanguage.ts';
import { loadRead, markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { mira } from '../test/mira.ts';
import { settings } from './settings.ts';
import SettingsScreen from './SettingsScreen.tsx';

type ScreenAccount = ComponentProps<typeof SettingsScreen>['account'];

const signedOut: ScreenAccount = {
  session: { signInWith: ['github'], needsAccount: false, player: null },
  reset: () => undefined,
  signOutEverywhere: async () => true,
  deleteAccount: async () => true,
};
const signedIn: ScreenAccount = {
  ...signedOut,
  session: { signInWith: ['github'], needsAccount: false, player: mira },
};

afterEach(cleanup);

const chosen = () =>
  screen
    .getAllByRole('radio', { checked: true })
    .map((radio) => radio.closest('label')?.textContent);

describe('the settings', () => {
  it('show what they are now, without an account', async () => {
    const { container } = render(<SettingsScreen store={inMemoryStore()} account={signedOut} />);
    expect(screen.getByRole('heading', { name: 'Settings' })).toHaveFocus();
    expect(chosen()).toEqual(['Practice', 'Map', 'All', 'TypeScript']);
    expect(screen.queryByText('Your account')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('save each choice as soon as it’s made', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    render(<SettingsScreen store={store} account={signedOut} />);
    for (const { name, choices, read } of settings) {
      const group = within(screen.getByRole('group', { name }));
      for (const choice of choices.toReversed()) {
        await user.click(group.getByRole('radio', { name: choice.name }));
        expect(read(store)).toBe(choice.value);
        expect(group.getByRole('radio', { name: choice.name })).toBeChecked();
      }
    }
  });

  it('have one language for the whole site', () => {
    render(<SettingsScreen store={inMemoryStore()} account={signedOut} />);
    const language = screen.getByRole('group', { name: 'Your language' });
    expect(within(language).getAllByRole('radio')).toHaveLength(3);
    expect(language).toHaveAccessibleDescription(/lessons.*data structures.*Problems/i);
    expect(language).toHaveAccessibleDescription(/write .* in TypeScript/);
    expect(screen.queryAllByRole('group', { name: /language/i })).toEqual([language]);
  });

  it('follow a change in another tab', () => {
    const store = inMemoryStore();
    render(<SettingsScreen store={store} account={signedOut} />);
    saveLanguage(store, 'java');
    act(() => void window.dispatchEvent(new StorageEvent('storage')));
    expect(screen.getByRole('radio', { name: 'Java' })).toBeChecked();
  });
});

describe('resetting progress', () => {
  it('clears the progress and leaves the settings, once the player confirms', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    markRead(store, 'closures', true);
    const reset = vi.fn(() => expect(loadRead(store)).toEqual([]));
    const { container } = render(
      <SettingsScreen store={store} account={{ ...signedOut, reset }} />,
    );
    await user.click(screen.getByRole('radio', { name: 'Java' }));
    expect(screen.getByText(/^Deletes everything .* in this browser\./)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    expect(screen.getByRole('dialog', { name: 'Reset your progress?' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(reset).toHaveBeenCalledOnce();
    expect(screen.getByText(/^Your progress is reset\./)).toHaveFocus();
    expect(screen.getByText('There’s nothing to reset.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Java' })).toBeChecked();
    await expectNoAxeViolations(container);
  });

  it('changes nothing when the player backs out', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    markRead(store, 'closures', true);
    render(<SettingsScreen store={store} account={signedOut} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Keep my progress' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(loadRead(store)).toEqual(['closures']);
  });

  it('isn’t offered to a blocked account, because the account wouldn’t be cleared', async () => {
    const store = inMemoryStore();
    markRead(store, 'closures', true);
    const session = {
      signInWith: ['github' as const],
      needsAccount: false,
      player: { ...mira, standing: 'blocked' as const },
    };
    const { container } = render(
      <SettingsScreen store={store} account={{ ...signedIn, session }} />,
    );
    expect(screen.queryByRole('button', { name: 'Reset my progress' })).not.toBeInTheDocument();
    expect(
      screen.getByText(/^You can’t reset your progress while your account is blocked\./),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says that it clears the account too, for somebody who is signed in', () => {
    render(<SettingsScreen store={inMemoryStore()} account={signedIn} />);
    expect(screen.getByText(/and the progress in your account\./)).toBeInTheDocument();
    expect(screen.getByText(/sign out before you reset\./)).toBeInTheDocument();
  });
});

describe('the account', () => {
  it('can be signed out everywhere', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    const signOutEverywhere = vi.fn(async () => true);
    const { container, rerender } = render(
      <SettingsScreen store={store} account={{ ...signedIn, signOutEverywhere }} />,
    );
    expect(screen.getByText('mira-dev')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('button', { name: 'Sign out everywhere' }));
    rerender(<SettingsScreen store={store} account={signedOut} />);

    expect(await screen.findByText(/^You’re signed out everywhere\./)).toHaveFocus();
    expect(signOutEverywhere).toHaveBeenCalledOnce();
    expect(screen.queryByText('mira-dev')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('is deleted once the player confirms', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    const deleteAccount = vi.fn(async () => true);
    const { container, rerender } = render(
      <SettingsScreen store={store} account={{ ...signedIn, deleteAccount }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    expect(screen.getByRole('dialog', { name: 'Delete your account?' })).toBeInTheDocument();
    expect(deleteAccount).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    rerender(<SettingsScreen store={store} account={signedOut} />);

    expect(await screen.findByText(/^Your account is deleted\./)).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete my account' })).not.toBeInTheDocument();
  });

  it('stays when the player backs out', async () => {
    const user = userEvent.setup();
    const deleteAccount = vi.fn(async () => true);
    render(<SettingsScreen store={inMemoryStore()} account={{ ...signedIn, deleteAccount }} />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Keep my account' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('is still there to try again when a request fails', async () => {
    const user = userEvent.setup();
    const fails = async () => false;
    render(
      <SettingsScreen
        store={inMemoryStore()}
        account={{ ...signedIn, signOutEverywhere: fails, deleteAccount: fails }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Sign out everywhere' }));
    expect(await screen.findByText(/^Signing out didn’t work\./)).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText(/^We couldn’t delete your account\./)).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeEnabled();
  });
});
