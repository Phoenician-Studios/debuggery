// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../../bug-hunt/progress.ts';
import { designSteps } from '../../system-design/designSteps.ts';
import { countedPlays } from '../../test/countedPlays.ts';
import { expectNoAxeViolations } from '../../test/axe.ts';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { LabPage } from '../lab/LabPage.tsx';
import { loadSolvedBlueprints } from '../solved.ts';
import { eveningOf } from './ownCrowd.ts';
import { reportOn } from './report.ts';
import { ticketSaleLab, type TicketSaleTypes } from './ticketSaleLab.ts';

type StartEvening = typeof ticketSaleLab.startRun;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** The real simulation, without the Worker that jsdom doesn't have. */
const playHere: StartEvening = ({ design, rush }) => ({
  report: Promise.resolve(reportOn(design, eveningOf(rush))),
  stop: () => undefined,
});

function open(startEvening: StartEvening = playHere, store = inMemoryStore()) {
  const view = render(
    <LabPage<TicketSaleTypes> lab={{ ...ticketSaleLab, startRun: startEvening }} store={store} />,
  );
  return { user: userEvent.setup(), store, ...view };
}

async function repair(user: ReturnType<typeof userEvent.setup>) {
  const fill = async (label: string, value: string) => {
    const field = screen.getByLabelText(label);
    await user.clear(field);
    await user.type(field, value);
  };
  await fill('How many', '4');
  await fill('Oldest copy to show', '2');
  await user.click(screen.getByLabelText(/^Save it on condition/));
  await user.click(screen.getByLabelText('For a set time'));
  await fill('How long', '9');
  await user.click(screen.getByLabelText(/^Let people in/));
  await fill('Let in', '400');
}

function numberOf(name: string) {
  const numbers = screen.getByRole('region', { name: 'The numbers' });
  const tile = within(numbers)
    .getAllByRole('listitem')
    .find((item) => item.textContent.startsWith(name));
  if (!tile) throw new Error(`There is no number called ${name}`);
  return tile;
}

describe('the ticket sale', { timeout: simulationTimeout }, () => {
  it('starts from a design that hasn’t been run', async () => {
    const { container } = open();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Not run yet');
    expect(screen.getByRole('heading', { name: '1 server' })).toBeInTheDocument();
    expect(screen.getByText('No seat is sold twice')).toBeInTheDocument();
    expect(numberOf('Seats sold')).toHaveTextContent(/Not run yet.*Target: 1,350 or more$/);
    expect(numberOf('Cost')).toHaveTextContent(/Target: \$300 or less$/);
    await expectNoAxeViolations(container);
  });

  it('goes through the five design steps in order', () => {
    open();
    const steps = screen
      .getAllByRole('heading', { level: 2 })
      .map(({ textContent }) => textContent)
      .filter((text) => /^\d\. /.test(text));
    expect(steps).toEqual(
      designSteps.map(({ name, action }, index) => `${index + 1}. ${name}: ${action}`),
    );
  });

  it('opens one step at a time, and folds them all after a run', async () => {
    const { user, container } = open();
    const folds = () =>
      [...container.querySelectorAll<HTMLDetailsElement>('details.step')].map((step) => step.open);
    expect(folds()).toEqual([true, false, false]);
    await user.click(screen.getByRole('button', { name: 'Next: Rough numbers' }));
    expect(folds()).toEqual([false, true, false]);
    expect(
      screen.getByText('Rough numbers', { exact: false, selector: 'h2 *' }).closest('summary'),
    ).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Next: API and data' }));
    await user.click(screen.getByRole('button', { name: 'Next: Overall design' }));
    expect(folds()).toEqual([false, false, false]);
    await user.tab();
    expect(screen.getByLabelText('How many')).toHaveFocus();

    await user.click(screen.getByText('Requirements', { exact: false, selector: 'h2 *' }));
    expect(folds()).toEqual([true, false, false]);
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('heading', { name: /targets met/ });
    expect(folds()).toEqual([false, false, false]);
  });

  it('gives what broke its official name, but only after a run', async () => {
    const { user } = open();
    expect(screen.queryByText('a double booking')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    const findings = await screen.findByRole('region', { name: 'What broke, in order' });
    expect(findings).toHaveTextContent('This is called saturation.');
    expect(findings).toHaveTextContent('This is called a double booking.');
  });

  it('checks an estimate, and puts it next to the run', async () => {
    const { user, store, container, unmount } = open();
    await user.type(screen.getByLabelText(/^Requests a second in the first/), '200');
    await user.type(screen.getByLabelText(/^Map requests a second one server/), '10');
    expect(screen.queryByText(/10,000 people × 2/)).not.toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByText(/10,000 people × 2/)).toHaveTextContent(/^Close enough/);
    expect(screen.getByText(/6 ÷ 0.1 is 60/)).toHaveTextContent(/^That’s less than half/);
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    const check = await screen.findByRole('region', { name: 'Your estimate and this run' });
    expect(within(check).getByRole('row', { name: /^At the peak/ })).toHaveTextContent(
      'At the peak200222457',
    );
    expect(check).toHaveTextContent('Someone whose seat was taken looks again');
    await expectNoAxeViolations(container);
    unmount();

    open(playHere, store);
    expect(screen.getByLabelText(/^Requests a second in the first/)).toHaveDisplayValue('200');
  });

  it('empties the estimate when the player starts over', async () => {
    const { user } = open();
    const peak = () => screen.getByLabelText(/^Requests a second in the first/);
    await user.type(peak(), '200');
    await user.type(screen.getByLabelText(/^Map requests a second one server/), '60');
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await user.click(await screen.findByRole('button', { name: 'Delete my runs and start over' }));
    expect(peak()).toHaveDisplayValue('');
    expect(screen.queryByText(/10,000 people × 2/)).not.toBeInTheDocument();
  });

  it('shows no estimate to someone who skipped it', async () => {
    const { user } = open();
    await user.click(screen.getByRole('button', { name: 'Go straight to the design' }));
    await user.tab();
    expect(screen.getByLabelText('How many')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('region', { name: 'What broke, in order' });
    expect(screen.queryByText('Your estimate and this run')).not.toBeInTheDocument();
  });

  it('shows what broke, and answers the guess', async () => {
    const { user, container } = open();
    await user.click(screen.getByLabelText('The database'));
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    const heading = await screen.findByRole('heading', { name: /2 of 5 targets met/ });
    await waitFor(() => expect(heading).toHaveFocus());
    const findings = screen.getByRole('region', { name: 'What broke, in order' });
    expect(findings).toHaveTextContent('You thought: the database.');
    expect(within(findings).getAllByRole('listitem')[0]).toHaveTextContent('The servers');
    expect(screen.getByLabelText('The database')).not.toBeChecked();
    await expectNoAxeViolations(container);
  });

  it('puts each number next to its goal', async () => {
    const { user } = open();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('heading', { name: /2 of 5 targets met/ });
    expect(numberOf('Seats sold')).toHaveTextContent(/915Missed\. Target: 1,350 or more$/);
    expect(numberOf('Cost')).toHaveTextContent(/\$60Met\. Target: \$300 or less$/);
    expect(numberOf('95 of 100')).toHaveTextContent('No target');
  });

  it('shows one chart at a time, with what broke on it', async () => {
    const { user, container } = open();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    expect(await screen.findByRole('img')).toHaveAccessibleName(
      /^Requests in 10 seconds .* slow or failed\.$/,
    );
    expect(screen.getByText(/The numbers along the top match the list/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Seats sold' }));
    expect(screen.getByRole('img')).toHaveAccessibleName(/^Seats sold over the evening/);
    expect(screen.getByText(/^The cross marks 1,350 seats at 19:30/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('plays the evening, and jumps to the moment something broke', async () => {
    const { user } = open();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    const time = await screen.findByRole('slider', { name: 'Time' });
    expect(time).toHaveAttribute('aria-valuetext', '19:00:10');

    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show 19:06:11 in the replay' }));
    expect(time).toHaveFocus();
    expect(time).toHaveAttribute('aria-valuetext', '19:06:20');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('leads from the results back to the design', async () => {
    const { user } = open();
    expect(screen.queryByRole('button', { name: 'Change the design' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await user.click(await screen.findByRole('button', { name: 'Change the design' }));
    await user.tab();
    expect(screen.getByLabelText('How many')).toHaveFocus();
  });

  // Holds that run out sell seats twice too, so the finding can't claim to know how it happened.
  it('points at the two customers of a seat sold twice, without naming the cause', async () => {
    const { user } = open();
    await user.click(screen.getByLabelText('For a set time'));
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    const findings = await screen.findByRole('region', { name: 'What broke, in order' });
    expect(findings).toHaveTextContent('Follow the two customers who bought it');
    expect(screen.getByText(/^Bought the same seat/)).toBeInTheDocument();
  });

  it('has a database and logs to read', async () => {
    const { user, container } = open();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await user.click(await screen.findByRole('tab', { name: 'Database' }));
    expect(screen.getAllByRole('table')).toHaveLength(2);
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('tab', { name: 'Logs' }));
    await user.type(screen.getByLabelText('Show lines with'), 'nothing like this');
    expect(screen.getByText(/^No lines contain/)).toBeInTheDocument();
  });

  it('says when the design has changed since the run', async () => {
    const { user } = open();
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('heading', { name: /targets met/ });
    await user.click(screen.getByLabelText(/^Lock the hall/));
    expect(screen.getByText(/^You’ve changed the design since/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'The system in run 1, before your change' }),
    ).toBeInTheDocument();
  });

  it('is solved once a design survives both nights', async () => {
    const plays = countedPlays();
    const { user, store, container } = open();
    await repair(user);
    expect(plays).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('heading', { name: /5 of 5 targets met/ });
    expect(screen.queryByText('How to think it through')).not.toBeInTheDocument();
    expect(loadSolvedBlueprints(store)).toEqual([]);
    expect(plays).toEqual([{ item: 'ticket-sale', event: 'start' }]);

    await user.click(screen.getByRole('button', { name: 'Run the second night' }));
    await screen.findByRole('heading', { name: /^The second night: 5 of 5/ });
    expect(
      await screen.findByRole('heading', { name: 'How to think it through' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Design a news feed' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /^Next lab: / })).toBeInTheDocument();
    expect(loadSolvedBlueprints(store)).toEqual(['ticket-sale']);
    expect(plays.slice(1)).toEqual([{ item: 'ticket-sale', event: 'solve' }]);
    await expectNoAxeViolations(container);
  });

  it('runs a crowd of the player’s own, which never solves the lab', async () => {
    const plays = countedPlays();
    const start = vi.fn(playHere);
    const { user, store, container } = open(start);
    await repair(user);
    await user.click(screen.getByLabelText('My own crowd'));
    const people = screen.getByLabelText('How many come');
    expect(people).toHaveDisplayValue('20000');
    await user.clear(people);
    await user.type(people, '9000');
    const seconds = screen.getByLabelText('Half are there within');
    await user.clear(seconds);
    await user.type(seconds, '30');
    await user.click(screen.getByLabelText(/^One server stops/));
    expect(screen.getByLabelText('It stops after')).toHaveDisplayValue('3');
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Run your own crowd' }));
    await screen.findByRole('heading', { name: 'Your own crowd: 5 of 5 targets met' });
    const ownCrowd = { people: 9000, halfWithinSeconds: 30, serverStopsAtMinute: 3 };
    expect(start).toHaveBeenLastCalledWith(expect.objectContaining({ rush: { ownCrowd } }));
    expect(screen.getByRole('status')).toHaveTextContent('Your own crowd: 5 of 5 targets met');
    expect(screen.getByText(/doesn’t count toward solving the lab/)).toBeInTheDocument();
    expect(
      screen.getByText('9,000 people · half within 30 s · a server stops after 3 min'),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);

    // Again, now that it has passed: still the same crowd, and still not solved.
    await user.click(screen.getByRole('button', { name: 'Run your own crowd' }));
    await screen.findByText('Run 2');
    expect(screen.queryByText('How to think it through')).not.toBeInTheDocument();
    expect(loadSolvedBlueprints(store)).toEqual([]);
    expect(plays.filter(({ event }) => event === 'solve')).toEqual([]);

    await user.click(screen.getByLabelText('The evening in the brief'));
    expect(screen.getByRole('button', { name: 'Run the evening' })).toBeInTheDocument();
    await user.click(screen.getByLabelText('My own crowd'));
    expect(screen.getByLabelText('How many come')).toHaveDisplayValue('9000');
  });

  it('keeps a crowd of the player’s own apart from the evening', async () => {
    const { user } = open();
    await user.type(screen.getByLabelText(/^Requests a second in the first/), '200');
    await user.type(screen.getByLabelText(/^Map requests a second one server/), '60');
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByRole('region', { name: 'Your estimate and this run' });

    await user.click(screen.getByLabelText('My own crowd'));
    await user.click(screen.getByRole('button', { name: 'Run your own crowd' }));
    await screen.findByRole('heading', { name: /^Your own crowd: / });
    expect(screen.queryByRole('button', { name: /^Compare with/ })).not.toBeInTheDocument();
    expect(numberOf('Seats sold')).not.toHaveTextContent('Run 1');
    expect(
      screen.queryByRole('region', { name: 'Your estimate and this run' }),
    ).not.toBeInTheDocument();
  });

  it('compares the latest run with any earlier one', async () => {
    const { user, container } = open();
    const servers = screen.getByLabelText('How many');
    const runButton = screen.getByRole('button', { name: 'Run the evening' });
    for (const count of ['1', '2', '3']) {
      await user.clear(servers);
      await user.type(servers, count);
      await user.click(runButton);
      await screen.findByText(`Run ${count}`);
    }
    expect(await screen.findByText(/^The faint line is run 2\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Compare with run 1' }));
    expect(screen.getByText(/^The faint line is run 1\./)).toBeInTheDocument();
    expect(numberOf('Seats sold')).toHaveTextContent(/Run 1: 915$/);

    await user.click(screen.getByRole('button', { name: 'Use the design of run 1' }));
    expect(servers).toHaveDisplayValue('1');
    await expectNoAxeViolations(container);
  });

  it('brings everything back after a reload, and forgets it when asked', async () => {
    const { user, store, unmount } = open();
    await user.click(screen.getByLabelText('For a set time'));
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByText('Run 1');
    unmount();

    open(playHere, store);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByLabelText('For a set time')).toBeChecked();
    expect(await screen.findByRole('slider', { name: 'Time' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete my runs and start over' }));
    expect(screen.getByRole('status')).toHaveTextContent('Not run yet');
    expect(screen.getByLabelText('Until it’s paid for')).toBeChecked();
  });

  it('can’t start over while an evening runs, or its result would come back', async () => {
    const start = vi.fn(playHere);
    const { user } = open(start);
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    expect(
      await screen.findByRole('button', { name: 'Delete my runs and start over' }),
    ).toBeEnabled();
    start.mockImplementationOnce(() => ({
      report: new Promise(() => undefined),
      stop: () => undefined,
    }));
    await user.click(screen.getByLabelText('For a set time'));
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    expect(screen.getByRole('button', { name: 'Delete my runs and start over' })).toBeDisabled();
  });

  it('still shows the results when an old evening can’t be played again', async () => {
    const first = open();
    await first.user.click(screen.getByRole('button', { name: 'Run the evening' }));
    await screen.findByText('Run 1');
    first.unmount();
    open(
      () => ({ report: Promise.reject(new Error('offline')), stop: () => undefined }),
      first.store,
    );
    expect(await screen.findByText(/couldn’t be played again/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /2 of 5 targets met/ })).toBeInTheDocument();
  });

  it('can’t be started twice, and stops when the player leaves', async () => {
    const stop = vi.fn();
    const start = vi.fn<StartEvening>(() => ({ report: new Promise(() => undefined), stop }));
    const { user, unmount } = open(start);
    const button = screen.getByRole('button', { name: 'Run the evening' });
    await user.click(button);
    await user.click(button);
    expect(screen.getByRole('status')).toHaveTextContent('The evening is running…');
    expect(start).toHaveBeenCalledOnce();
    unmount();
    expect(stop).toHaveBeenCalledOnce();
  });

  it('says when the simulation didn’t start, and lets the player try again', async () => {
    const failHere: StartEvening = () => ({
      report: Promise.reject(new Error('offline')),
      stop: () => undefined,
    });
    const start = vi.fn(playHere).mockImplementationOnce(failHere);
    const { user, container } = open(start);
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    expect(await screen.findByText(/didn’t start/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('button', { name: 'Run the evening' }));
    expect(await screen.findByRole('heading', { name: /2 of 5 targets met/ })).toBeInTheDocument();
  });
});
