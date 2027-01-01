// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { storedData } from '../../../shared/storedData.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import PrivacyScreen from './PrivacyScreen.tsx';

const theSwitch = vi.hoisted(() => ({ collectsCrashes: true }));
vi.mock('../../../shared/crashSwitch.ts', () => theSwitch);

afterEach(cleanup);

describe('PrivacyScreen', () => {
  it('says the main things first, and keeps the details folded away', async () => {
    const user = userEvent.setup();
    const { container } = render(<PrivacyScreen />);

    expect(screen.getByRole('heading', { name: 'Privacy' })).toHaveFocus();
    expect(screen.getByText(/^You can read the lessons without an account\./)).toBeVisible();
    expect(screen.getByText(/any name and avatar you choose here/)).toBeVisible();
    expect(screen.getByText(/what you start and solve with your account/)).toBeVisible();
    expect(screen.getByText(/limit or block the account/)).toHaveTextContent(/for a year/);
    expect(screen.getByText(/^Changed on January 1, 2027/)).toBeVisible();
    expect(screen.getByText('Feedback is anonymous.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/#/settings');
    for (const { what } of storedData) expect(screen.getByText(what)).not.toBeVisible();
    await expectNoAxeViolations(container);

    await user.click(screen.getByText('All the details'));
    for (const { what } of storedData) expect(screen.getByText(what)).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('covers what isn’t about an account in the details', async () => {
    const user = userEvent.setup();
    render(<PrivacyScreen />);
    await user.click(screen.getByText('All the details'));
    expect(screen.getByText(/^Cloudflare Web Analytics counts visits/)).toBeVisible();
    expect(screen.getByText(/is started and solved each day/)).toBeVisible();
    expect(screen.getByText(/^We count how many accounts there are/)).toBeVisible();
    expect(screen.getByText(/we may copy it to our task list in Jira/)).toBeVisible();
    expect(screen.getByText(/whether we’ve dealt with it/)).toBeVisible();
    expect(screen.getByText(/^We delete your account when you ask/)).toHaveTextContent(
      /Only a limit or a block stays/,
    );
    expect(screen.getByText(/^To stop floods/)).toHaveTextContent(/We don’t store the address\.$/);
  });

  it('mentions crashes only while the site counts them', () => {
    render(<PrivacyScreen />);
    expect(screen.getByText(/^We count visits, accounts, plays and crashes\./)).toBeInTheDocument();
    expect(screen.getByText(/If the site breaks/)).toBeInTheDocument();
    cleanup();

    theSwitch.collectsCrashes = false;
    render(<PrivacyScreen />);
    expect(screen.getByText(/^We count visits, accounts and plays\./)).toBeInTheDocument();
    expect(screen.queryByText(/If the site breaks/)).not.toBeInTheDocument();
    theSwitch.collectsCrashes = true;
  });
});
