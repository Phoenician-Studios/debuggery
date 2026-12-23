// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BugHunt } from '../bug-hunt/BugHunt.tsx';
import { inMemoryStore, loadBestScores } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref } from '../bug-hunt/useHashRoute.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { loadTravelLog } from '../galaxy/travelLog.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';

afterEach(() => {
  cleanup();
  goTo('');
});

async function openIncident() {
  const store = inMemoryStore();
  const onProgress = vi.fn();
  goTo(incidentHref('charged-twice'));
  const { container } = render(<BugHunt store={store} onProgress={onProgress} />);
  await screen.findByRole('heading', { name: 'A customer gets charged twice' }, { timeout: 5_000 });
  return { user: userEvent.setup(), store, onProgress, container };
}

describe('an incident', () => {
  it('keeps pinned evidence in one list', async () => {
    const { user } = await openIncident();
    await user.type(screen.getByLabelText('Show lines with'), 'F-2046');
    await user.click(screen.getByRole('button', { name: /^Pin no answer from payment provider/ }));
    const pins = screen.getByRole('region', { name: 'Pinned' });
    expect(within(pins).getByText(/order=F-2046 attempt=1/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Database' }));
    await user.click(screen.getByRole('button', { name: 'Pin charges row ch_707' }));
    expect(within(pins).getAllByRole('listitem')).toHaveLength(2);
  });

  // One test each, because an axe check of this much evidence is slow.
  it('has accessible logs', async () => {
    const { container } = await openIncident();
    await expectNoAxeViolations(container);
  });

  it('has accessible tables, with a row pinned', async () => {
    const { user, container } = await openIncident();
    await user.click(screen.getByRole('tab', { name: 'Database' }));
    await user.click(screen.getByLabelText('Pin charges row ch_707'));
    await expectNoAxeViolations(container);
  });

  it('has accessible deploys, with one open', async () => {
    const { user, container } = await openIncident();
    await user.click(screen.getByRole('tab', { name: 'Deploys' }));
    await user.click(screen.getByText('Stop customers waiting so long when payments are slow'));
    await expectNoAxeViolations(container);
  });

  it('can be solved from the cause to the debrief', async () => {
    const { user, store, onProgress, container } = await openIncident();
    await user.click(screen.getByRole('tab', { name: 'Code' }));
    await user.click(screen.getByRole('button', { name: 'config.ts' }));
    await user.click(screen.getByRole('button', { name: /paymentTimeoutMs = 2_000/ }));
    expect(screen.getByText(/This is what set it off tonight/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'payments.ts' }));
    await user.click(screen.getByRole('button', { name: /idempotencyKey: newKey\(\)/ }));
    expect(screen.getByRole('heading', { name: 'How would you fix it?' })).toHaveFocus();

    const rollBack = screen.getByRole('button', { name: /Roll back deploy 413/ });
    await user.click(rollBack);
    expect(rollBack).toBeDisabled();
    expect(within(rollBack).getByText(/the customer still pays twice/)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: /Make the key once/ }));
    expect(screen.getByRole('heading', { name: /What would you do first/ })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Send an alert/ }));

    expect(screen.getByRole('heading', { name: 'Resolved, 75/100' })).toHaveFocus();
    expect(screen.getByText('· Your pick')).toBeInTheDocument();
    expect(loadBestScores(store)).toEqual({ 'charged-twice': 75 });
    expect(onProgress).toHaveBeenCalled();
    expect(loadTravelLog(store).unlockedIds).toEqual([]);
    await expectNoAxeViolations(container);
  });

  it('welcomes someone new with free hints and an easier bug', async () => {
    const { user } = await openIncident();
    const easyBug = levels.find(({ difficulty }) => difficulty === 'easy');
    expect(screen.getByRole('link', { name: 'Start with a smaller bug' })).toHaveAttribute(
      'href',
      levelHref(easyBug?.id ?? ''),
    );

    await user.click(screen.getByRole('button', { name: 'Show a hint' }));
    await user.click(screen.getByRole('button', { name: 'Show the next hint' }));
    await user.click(screen.getByRole('button', { name: 'Show the next hint' }));
    expect(screen.getByText('That’s every hint.')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('keeps the filter while the player looks at other evidence', async () => {
    const { user } = await openIncident();
    await user.type(screen.getByLabelText('Show lines with'), 'nothing like this');
    expect(screen.getByText(/No lines contain all of that/)).toBeInTheDocument();

    const logs = screen.getByRole('tab', { name: 'Logs' });
    await user.click(logs);
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Database' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Code' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(logs).toHaveFocus();
    expect(screen.getByLabelText('Show lines with')).toHaveValue('nothing like this');
  });

  it('has a page for an incident that does not exist', () => {
    goTo(incidentHref('nope'));
    render(<BugHunt store={inMemoryStore()} />);
    expect(screen.getByText(/no incident called “nope”/)).toBeInTheDocument();
  });
});
