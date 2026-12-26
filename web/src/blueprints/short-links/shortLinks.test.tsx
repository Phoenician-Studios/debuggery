// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { inMemoryStore } from '../../bug-hunt/progress.ts';
import { designSteps } from '../../system-design/designSteps.ts';
import { expectNoAxeViolations } from '../../test/axe.ts';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { LabPage } from '../lab/LabPage.tsx';
import { loadSolvedBlueprints } from '../solved.ts';
import { bigShow, weekday } from './morning.ts';
import { reportOn } from './report.ts';
import { shortLinksLab, type ShortLinksTypes } from './shortLinksLab.ts';

afterEach(cleanup);

type StartMorning = typeof shortLinksLab.startRun;

/** The real simulation, without the Worker that jsdom doesn't have. */
const playHere: StartMorning = ({ design, rush }) => ({
  report: Promise.resolve(reportOn(design, rush === 'second' ? bigShow : weekday)),
  stop: () => undefined,
});

function open(startRun: StartMorning = playHere, store = inMemoryStore()) {
  const view = render(
    <LabPage<ShortLinksTypes> lab={{ ...shortLinksLab, startRun }} store={store} />,
  );
  return { user: userEvent.setup(), store, ...view };
}

const runMorning = () => screen.getByRole('button', { name: 'Run the morning' });

async function fill(user: ReturnType<typeof userEvent.setup>, label: string, value: string) {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  await user.type(field, value);
}

describe('the link shortener', { timeout: simulationTimeout }, () => {
  it('goes through the five design steps before the first run', async () => {
    const { container } = open();
    const steps = screen
      .getAllByRole('heading', { level: 2 })
      .map(({ textContent }) => textContent)
      .filter((text) => /^\d\. /.test(text));
    expect(steps).toHaveLength(designSteps.length);
    expect(screen.getByRole('status')).toHaveTextContent('Not run yet');
    expect(screen.getByRole('heading', { name: '2 servers' })).toBeInTheDocument();
    expect(screen.getByText('Every new link is saved, and none replaces another')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('checks an estimate, and puts it next to the run', async () => {
    const { user, container } = open();
    await user.type(screen.getByLabelText('Clicks a second during the day'), '800');
    await user.type(screen.getByLabelText('Links the database can read in a second'), '20');
    await user.type(screen.getByLabelText(/^Of 100 random codes/), '33');
    expect(screen.queryByText(/35,000,000 clicks/)).not.toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByText(/35,000,000 clicks/)).toHaveTextContent(/^Close enough.* 810 a second/);
    expect(screen.getByText(/seconds each is 200/)).toHaveTextContent(/^That’s less than half/);
    expect(screen.getByText(/62⁵/)).toHaveTextContent(/916 million codes, and 300 million/);
    await expectNoAxeViolations(container);

    await user.click(runMorning());
    const check = await screen.findByRole('region', { name: 'Your estimate and this run' });
    expect(within(check).getByRole('row', { name: /^Database reads/ })).toHaveTextContent(
      'Database reads20200 at most',
    );
  });

  it('shows what broke, with links and logs to read', async () => {
    const { user, container } = open();
    await user.click(screen.getByLabelText('Two links get one code'));
    await user.click(runMorning());
    const heading = await screen.findByRole('heading', { name: /3 of 6 targets met/ });
    await waitFor(() => expect(heading).toHaveFocus());
    const findings = screen.getByRole('region', { name: 'What broke, in order' });
    expect(findings).toHaveTextContent('You were right.');
    expect(screen.getAllByRole('table')).toHaveLength(3);
    expect(screen.getByText(/new links took a code from another/)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('tab', { name: 'Logs' }));
    expect(screen.getAllByText(/row already existed/).length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });

  it('is solved once a design survives the big show', async () => {
    const { user, store, container } = open();
    await fill(user, 'How many', '6');
    await fill(user, 'Room for', '10000');
    await fill(user, 'Keep a link for', '30');
    await fill(user, 'Characters', '6');
    await user.click(screen.getByLabelText(/^The first one asks/));
    await user.click(screen.getByLabelText(/or pick again$/));
    await user.click(runMorning());
    await screen.findByRole('heading', { name: /6 of 6 targets met/ });
    expect(loadSolvedBlueprints(store)).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Run the big show' }));
    await screen.findByRole('heading', { name: /^The big show: 6 of 6/ });
    expect(
      await screen.findByRole('heading', { name: 'How to think it through' }),
    ).toBeInTheDocument();
    expect(loadSolvedBlueprints(store)).toEqual(['short-links']);
    await expectNoAxeViolations(container);
  });

  it('draws a design without a cache', async () => {
    const { user } = open();
    await fill(user, 'Room for', '0');
    expect(screen.getByText('None. Every click reads the database')).toBeInTheDocument();
  });

  it('says when the simulation didn’t start', async () => {
    const { user, container } = open(() => ({
      report: Promise.reject(new Error('offline')),
      stop: () => undefined,
    }));
    await user.click(runMorning());
    expect(await screen.findByText(/didn’t start/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
