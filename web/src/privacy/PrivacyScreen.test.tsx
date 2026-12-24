// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { storedData } from '../../../shared/storedData.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { PrivacyScreen } from './PrivacyScreen.tsx';

const theSwitch = vi.hoisted(() => ({ collectsCrashes: false }));
vi.mock('../../../shared/crashSwitch.ts', () => theSwitch);

const signedOut: Account = {
  session: { signInAvailable: true, player: null },
  saveStatus: 'saved',
  storeVersion: 0,
  save: () => undefined,
  reset: () => undefined,
  signOut: async () => true,
  deleteAccount: async () => true,
};
const signedIn: Account = {
  ...signedOut,
  session: {
    signInAvailable: true,
    player: { id: 42, username: 'mira-dev', signedUpAt: '2026-12-01' },
  },
};

afterEach(cleanup);

describe('PrivacyScreen', () => {
  it('lists everything we store, and has no delete button when signed out', async () => {
    const { container } = render(<PrivacyScreen account={signedOut} />);

    expect(screen.getByRole('heading', { name: 'Privacy' })).toHaveFocus();
    for (const { what } of storedData) expect(screen.getByText(what)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('tells everyone about the visit counts, signed in or not', () => {
    for (const account of [signedOut, signedIn]) {
      render(<PrivacyScreen account={account} />);
      expect(screen.getByRole('heading', { name: 'Counting visits' })).toBeInTheDocument();
      expect(screen.getByText(/we use Cloudflare Web Analytics/)).toBeInTheDocument();
      expect(screen.getByText(/without anything that says who played/)).toBeInTheDocument();
      cleanup();
    }
  });

  it('mentions crashes only while the site counts them', async () => {
    render(<PrivacyScreen account={signedOut} />);
    expect(screen.queryByText(/If the site breaks/)).not.toBeInTheDocument();
    cleanup();

    theSwitch.collectsCrashes = true;
    const { container } = render(<PrivacyScreen account={signedOut} />);
    expect(screen.getByRole('heading', { name: 'Counting crashes' })).toBeInTheDocument();
    expect(screen.getByText(/doesn’t say who you are/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
    theSwitch.collectsCrashes = false;
  });

  it('deletes the account once the player confirms', async () => {
    const user = userEvent.setup();
    const deleteAccount = vi.fn(async () => true);
    const { container, rerender } = render(
      <PrivacyScreen account={{ ...signedIn, deleteAccount }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    expect(screen.getByRole('dialog', { name: 'Delete your account?' })).toBeInTheDocument();
    expect(deleteAccount).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    rerender(<PrivacyScreen account={signedOut} />);
    const message = await screen.findByText(/^Your account is deleted\. /);
    await waitFor(() => expect(message).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('deletes nothing when the player backs out', async () => {
    const user = userEvent.setup();
    const deleteAccount = vi.fn(async () => true);
    render(<PrivacyScreen account={{ ...signedIn, deleteAccount }} />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Keep my account' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('says so when deleting fails', async () => {
    const user = userEvent.setup();
    render(<PrivacyScreen account={{ ...signedIn, deleteAccount: async () => false }} />);
    await user.click(screen.getByRole('button', { name: 'Delete my account' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/^We couldn’t delete your account/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete my account' })).toBeInTheDocument();
  });
});
