// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { inMemoryStore } from '../../bug-hunt/progress.ts';
import { expectNoAxeViolations } from '../../test/axe.ts';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { LabPage } from '../lab/LabPage.tsx';
import { loadSolvedBlueprints } from '../solved.ts';
import { sale, weekday } from './afternoon.ts';
import { orderConfirmationsLab, type OrderConfirmationsTypes } from './orderConfirmationsLab.ts';
import { reportOn } from './report.ts';

afterEach(cleanup);

type StartAfternoon = typeof orderConfirmationsLab.startRun;

/** The real simulation, without the Worker that jsdom doesn't have. */
const playHere: StartAfternoon = ({ design, rush }) => ({
  report: Promise.resolve(reportOn(design, rush === 'second' ? sale : weekday)),
  stop: () => undefined,
});

function open(startRun: StartAfternoon = playHere, store = inMemoryStore()) {
  const view = render(
    <LabPage<OrderConfirmationsTypes> lab={{ ...orderConfirmationsLab, startRun }} store={store} />,
  );
  return { user: userEvent.setup(), store, ...view };
}

const runAfternoon = () => screen.getByRole('button', { name: 'Run the afternoon' });

describe('the order confirmations', { timeout: simulationTimeout }, () => {
  it('starts from a shop that doesn’t use its queue', async () => {
    const { container } = open();
    expect(screen.getByRole('status')).toHaveTextContent('Not run yet');
    expect(screen.getByRole('heading', { name: '4 servers' })).toBeInTheDocument();
    expect(screen.getByText('Not used')).toBeInTheDocument();
    expect(screen.getByText('No plant is sold that isn’t in stock')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('checks an estimate, and puts it next to the run', async () => {
    const { user, container } = open();
    await user.type(screen.getByLabelText('Orders a second during the day'), '10');
    await user.type(screen.getByLabelText(/^Checkouts in progress at once/), '30');
    await user.type(screen.getByLabelText(/^Workers busy at once/), '5');
    await user.keyboard('{Enter}');
    expect(screen.getByText(/216,000 orders ÷/)).toHaveTextContent(/^Close enough.* 10 a second/);
    expect(screen.getByText(/This is Little’s law/)).toHaveTextContent(/^That’s less than half/);
    await expectNoAxeViolations(container);

    await user.click(runAfternoon());
    const check = await screen.findByRole('region', { name: 'Your estimate and this run' });
    expect(within(check).getByRole('row', { name: /^Places/ })).toHaveTextContent('80 of 80');
  });

  it('shows what broke, with orders and logs to read', async () => {
    const { user, container } = open();
    await user.click(runAfternoon());
    const heading = await screen.findByRole('heading', { name: /4 of 6 targets met/ });
    await waitFor(() => expect(heading).toHaveFocus());
    const findings = screen.getByRole('region', { name: 'What broke, in order' });
    expect(findings).toHaveTextContent('This is called a cascading failure.');
    // The first design loses emails and never sends a wrong one, so two of the four have no rows.
    expect(screen.getAllByRole('table')).toHaveLength(2);
    expect(screen.getAllByText('0 rows')).toHaveLength(2);
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('tab', { name: 'Logs' }));
    expect(screen.getAllByText(/mail provider returned 503/).length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });

  it('is solved once a design survives the sale', async () => {
    const { user, store, container } = open();
    await user.click(screen.getByLabelText(/^Save the order and reserve the stock\./));
    expect(screen.queryByText('Not used')).not.toBeInTheDocument();
    await user.click(screen.getByLabelText(/^Save the job in the same transaction/));
    const workers = screen.getByLabelText('How many');
    await user.clear(workers);
    await user.type(workers, '16');
    await user.click(screen.getByLabelText('When the job is done'));
    await user.click(screen.getByLabelText(/^Try again after/));
    await user.click(screen.getByLabelText(/^Give the mail provider the order number/));
    await user.click(runAfternoon());
    await screen.findByRole('heading', { name: /6 of 6 targets met/ });
    expect(loadSolvedBlueprints(store)).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Run the big sale' }));
    await screen.findByRole('heading', { name: /^The big sale: 6 of 6/ });
    expect(
      await screen.findByRole('heading', { name: 'How to think it through' }),
    ).toBeInTheDocument();
    expect(loadSolvedBlueprints(store)).toEqual(['order-confirmations']);
    await expectNoAxeViolations(container);
  });
});
