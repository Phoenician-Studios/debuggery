// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { storedData } from '../../../shared/storedData.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { PrivacyScreen } from './PrivacyScreen.tsx';

const theSwitch = vi.hoisted(() => ({ collectsCrashes: true }));
vi.mock('../../../shared/crashSwitch.ts', () => theSwitch);

const signedOut: Account = {
  session: { signInWith: ['github'], player: null },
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
    signInWith: ['github'],
    player: { id: 42, username: 'mira-dev', signedUpAt: '2026-12-01' },
  },
};

afterEach(cleanup);

describe('PrivacyScreen', () => {
  it('says the main things first, and keeps the details folded away', async () => {
    const user = userEvent.setup();
    const { container } = render(<PrivacyScreen account={signedOut} />);

    expect(screen.getByRole('heading', { name: 'Privacy' })).toHaveFocus();
    expect(screen.getByText(/then stay in your browser/)).toBeVisible();
    expect(screen.getByText('Feedback is anonymous.')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    for (const { what } of storedData) expect(screen.getByText(what)).not.toBeVisible();
    await expectNoAxeViolations(container);

    await user.click(screen.getByText('All the details'));
    for (const { what } of storedData) expect(screen.getByText(what)).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('covers what isn’t about an account in the details, signed in or not', async () => {
    const user = userEvent.setup();
    for (const account of [signedOut, signedIn]) {
      render(<PrivacyScreen account={account} />);
      await user.click(screen.getByText('All the details'));
      expect(screen.getByText(/^Cloudflare Web Analytics counts visits/)).toBeVisible();
      expect(screen.getByText(/is started and solved each day/)).toBeVisible();
      expect(screen.getByText(/we may copy it to our task list in Jira/)).toBeVisible();
      cleanup();
    }
  });

  it('mentions crashes only while the site counts them', () => {
    render(<PrivacyScreen account={signedOut} />);
    expect(screen.getByText(/^We count visits, plays and crashes\./)).toBeInTheDocument();
    expect(screen.getByText(/If the site breaks/)).toBeInTheDocument();
    cleanup();

    theSwitch.collectsCrashes = false;
    render(<PrivacyScreen account={signedOut} />);
    expect(screen.getByText(/^We count visits and plays\./)).toBeInTheDocument();
    expect(screen.queryByText(/If the site breaks/)).not.toBeInTheDocument();
    theSwitch.collectsCrashes = true;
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
