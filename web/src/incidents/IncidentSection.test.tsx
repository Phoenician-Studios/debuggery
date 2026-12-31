// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { loadBestScores } from '../best-scores/bestScores.ts';
import { levelHref } from '../addresses/hrefs.ts';
import { levels } from '../catalog/levels.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { countedPlays } from '../test/countedPlays.ts';
import { saveCaseFile } from './caseFile.ts';
import IncidentSection from './IncidentSection.tsx';
import { loadIncident } from './loadIncident.ts';

// The links to lessons load every lesson. That takes seconds on a busy machine, so no test pays for it.
beforeAll(async () => {
  await import('../lesson-links/LessonLinks.tsx');
}, 30_000);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openIncident(store = inMemoryStore()) {
  const onProgress = vi.fn();
  const { container } = render(
    <IncidentSection incidentId="charged-twice" store={store} onProgress={onProgress} />,
  );
  await screen.findByRole('heading', { name: 'A customer gets charged twice' }, { timeout: 5_000 });
  return { user: userEvent.setup(), store, onProgress, container };
}

describe('an incident', () => {
  it('keeps pinned evidence in one list', async () => {
    const { user } = await openIncident();
    await user.type(screen.getByLabelText('Show lines with'), 'F-2046');
    await user.click(
      screen.getByRole('button', { name: /^Pin no response from payment provider/ }),
    );
    const pins = screen.getByRole('region', { name: 'Pinned' });
    expect(within(pins).getByText(/order=F-2046 attempt=1/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Database' }));
    await user.click(screen.getByRole('button', { name: 'Pin charges row ch_707' }));
    expect(within(pins).getAllByRole('listitem')).toHaveLength(2);
  });

  it('leads from the evidence to the notes, and back to the same place', async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const { user } = await openIncident();
    const toNotes = screen.getByRole('button', { name: 'Notes and hints' });
    vi.stubGlobal('scrollY', 1500);
    await user.click(toNotes);
    expect(screen.getByRole('heading', { name: 'What do you think is going on?' })).toHaveFocus();

    vi.stubGlobal('scrollY', 4000);
    await user.click(screen.getByRole('button', { name: 'Back to the evidence' }));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 1500);
    expect(toNotes).toHaveFocus();
  });

  it('leads to the start of the evidence when the player scrolled to the notes', async () => {
    const { user } = await openIncident();
    await user.click(screen.getByRole('button', { name: 'Back to the evidence' }));
    expect(screen.getByRole('heading', { name: 'Evidence' })).toHaveFocus();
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

  it.each<[string, (user: UserEvent) => Promise<void>]>([
    [
      'a pin',
      async (user) => {
        await user.click(screen.getByRole('tab', { name: 'Database' }));
        await user.click(screen.getByRole('button', { name: 'Pin charges row ch_707' }));
      },
    ],
    ['a note', (user) => user.type(screen.getByLabelText('What do you think is going on?'), 'x')],
    ['a hint', (user) => user.click(screen.getByRole('button', { name: 'Show a hint' }))],
    [
      'a selected line',
      async (user) => {
        await user.click(screen.getByRole('tab', { name: 'Code' }));
        await user.click(screen.getByRole('button', { name: /^Line 1:/ }));
      },
    ],
  ])('counts %s as the start', async (_, act) => {
    const plays = countedPlays();
    const { user } = await openIncident();
    expect(plays).toEqual([]);
    await act(user);
    expect(plays).toEqual([{ item: 'charged-twice', event: 'start' }]);
  });

  it('can be solved from the cause to the debrief', async () => {
    const plays = countedPlays();
    const { user, store, onProgress } = await openIncident();
    await user.click(screen.getByRole('tab', { name: 'Code' }));
    await user.click(screen.getByRole('button', { name: 'config.ts' }));
    await user.click(screen.getByRole('button', { name: /paymentTimeoutMs = 2_000/ }));
    expect(screen.queryByText(/This is what set it off tonight/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /is the problem$/ }));
    expect(screen.getByText(/This is what set it off tonight/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'payments.ts' }));
    await guessLine(user, screen.getByRole('button', { name: /idempotencyKey: newKey\(\)/ }));
    expect(screen.getByRole('heading', { name: 'How would you fix the cause?' })).toHaveFocus();
    expect(screen.getByText(/^That’s the cause/)).toHaveClass('right-answer');

    const rollBack = screen.getByRole('button', { name: /Roll back deploy 413/ });
    const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
    await user.click(rollBack);
    expect(scrolled.mock.contexts.at(-1)).toHaveTextContent(
      /That fix still fails.*still pays twice/,
    );
    expect(rollBack).toBeDisabled();
    expect(within(rollBack).getByText(/the customer still pays twice/)).toBeInTheDocument();
    const results = screen.getByRole('region', {
      name: 'We ran 5 more tests on that fix. 1 failed.',
    });
    expect(within(results).getAllByRole('listitem')[0]).toHaveTextContent(
      "Fail when the response gets lost, the customer isn't charged again",
    );

    await user.click(screen.getByRole('button', { name: /Make the key once/ }));
    expect(screen.getByRole('heading', { name: /What would you do first/ })).toHaveFocus();
    expect(scrolled.mock.contexts.at(-1)).toHaveTextContent(/Fixed. All the tests pass/);
    expect(screen.getByRole('region', { name: /5 more tests.*All passed/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Send an alert/ }));

    expect(screen.getByRole('heading', { name: 'Resolved, 75/100' })).toHaveFocus();
    expect(screen.getByText('· Your pick')).toBeInTheDocument();
    expect(screen.queryByText(/−5/)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Pinned' })).not.toBeInTheDocument();
    expect(screen.getByText(/Topics: payments, retries, timeouts/)).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /^The lessons? behind it$/ }, { timeout: 5_000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Next incident: / })).toBeInTheDocument();
    expect(loadBestScores(store)).toEqual({ 'charged-twice': 75 });
    expect(onProgress).toHaveBeenCalled();
    expect(plays).toEqual([
      { item: 'charged-twice', event: 'start' },
      { item: 'charged-twice', event: 'solve' },
    ]);
  });

  it('has accessible test results after a wrong fix', async () => {
    const store = inMemoryStore();
    const incident = await loadIncident('charged-twice');
    const wrongFix = incident.fixes.find(({ correct }) => !correct);
    if (!wrongFix) throw new Error('charged-twice needs a wrong fix');
    saveCaseFile(store, incident, {
      actions: [
        { type: 'accuse-line', line: incident.fault },
        { type: 'choose-fix', fixId: wrongFix.id },
      ],
      notes: '',
    });
    const { container } = await openIncident(store);
    expect(screen.getByRole('region', { name: /1 failed/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('lets go of the selected line when another file is opened', async () => {
    const { user } = await openIncident();
    await user.click(screen.getByRole('tab', { name: 'Code' }));
    await user.click(screen.getByRole('button', { name: 'config.ts' }));
    await user.click(screen.getByRole('button', { name: /paymentTimeoutMs = 2_000/ }));
    expect(screen.getByRole('button', { name: /is the problem$/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'payments.ts' }));
    expect(screen.queryByRole('button', { name: /is the problem$/ })).not.toBeInTheDocument();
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
    expect(screen.getByText(/No lines match all of that/)).toBeInTheDocument();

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

  it('follows a name through all the evidence, in time order', async () => {
    const { user, container } = await openIncident();
    await user.type(screen.getByLabelText('Show lines with'), 'F-2046');
    const [name] = screen.getAllByRole('button', { name: 'F-2046' });
    if (!name) throw new Error('F-2046 has to be in the logs');
    await user.click(name);

    expect(name).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('combobox', { name: 'Follow a name' })).toHaveValue('F-2046');
    expect(screen.getByRole('tab', { name: 'Database 4 with F-2046' })).toBeInTheDocument();
    const trail = screen.getByRole('region', { name: 'F-2046, in time order' });
    const times = within(trail)
      .getAllByRole('listitem')
      .map((item) => item.querySelector('time')?.dateTime ?? '');
    expect(times).toEqual([...times].sort());

    await user.click(screen.getByRole('tab', { name: /^Database/ }));
    expect(screen.getByRole('row', { name: /ch_707/ })).toHaveAttribute('data-followed', 'true');
    expect(screen.getByRole('row', { name: /ch_701 F-2040/ })).toHaveAttribute(
      'data-followed',
      'false',
    );
    await expectNoAxeViolations(container);
  });

  it('follows a name with the keyboard alone, and stops again', async () => {
    const { user } = await openIncident();
    const list = screen.getByRole('combobox', { name: 'Follow a name' });
    await user.selectOptions(list, 'F-2046');
    expect(screen.getByRole('heading', { name: 'F-2046, in time order' })).toBeInTheDocument();
    for (const name of screen.getAllByRole('button', { name: 'F-2046' })) {
      expect(name).toHaveAttribute('tabindex', '-1');
    }

    await user.click(screen.getByRole('button', { name: 'Stop following' }));
    expect(screen.queryByRole('heading', { name: /in time order/ })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Database' })).toBeInTheDocument();
    await user.selectOptions(list, 'F-2046');
    await user.selectOptions(list, '');
    expect(screen.queryByRole('heading', { name: /in time order/ })).not.toBeInTheDocument();
  });

  it('can show only the warnings and errors', async () => {
    const { user } = await openIncident();
    expect(screen.getAllByText('INFO').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('checkbox', { name: 'Only warnings and errors' }));
    expect(screen.queryByText('INFO')).not.toBeInTheDocument();
    expect(screen.getAllByText('WARN').length).toBeGreaterThan(0);
  });

  it('opens where the player left it', async () => {
    const { user, store } = await openIncident();
    await user.type(screen.getByLabelText('What do you think is going on?'), 'Two keys.');
    await user.click(screen.getByRole('button', { name: 'Show a hint' }));
    await user.click(screen.getByRole('tab', { name: 'Database' }));
    await user.click(screen.getByRole('button', { name: 'Pin charges row ch_707' }));
    cleanup();

    await openIncident(store);
    expect(screen.getByLabelText('What do you think is going on?')).toHaveValue('Two keys.');
    expect(screen.getByRole('button', { name: 'Show the next hint' })).toBeInTheDocument();
    const pins = screen.getByRole('region', { name: 'Pinned' });
    expect(within(pins).getByText(/ch_707/)).toBeInTheDocument();
  });

  it('can be started over', async () => {
    const store = inMemoryStore();
    saveCaseFile(store, await loadIncident('charged-twice'), {
      actions: [{ type: 'open-hint' }],
      notes: 'Two keys.',
    });
    const plays = countedPlays();
    const { user, container } = await openIncident(store);
    await user.click(screen.getByText('Start over'));
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Clear them and start over' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByLabelText('What do you think is going on?')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Show a hint' })).toBeInTheDocument();
    expect(screen.queryByText('Start over')).not.toBeInTheDocument();
    // Neither coming back to saved work nor clearing it is a start.
    expect(plays).toEqual([]);
  });

  it('shows what the player thought in the debrief, and scores a resolved incident once', async () => {
    const store = inMemoryStore();
    const incident = await loadIncident('charged-twice');
    const [prevention] = incident.preventions;
    const fix = incident.fixes.find(({ correct }) => correct);
    if (!prevention || !fix) throw new Error('charged-twice needs a fix and a prevention');
    saveCaseFile(store, incident, {
      actions: [
        { type: 'accuse-line', line: incident.fault },
        { type: 'choose-fix', fixId: fix.id },
        { type: 'choose-prevention', preventionId: prevention.id },
      ],
      notes: 'The provider is slow.',
    });
    const { onProgress, container } = await openIncident(store);
    expect(screen.getByRole('heading', { name: 'What you thought' })).toBeInTheDocument();
    expect(screen.getByText('The provider is slow.')).toBeInTheDocument();
    expect(onProgress).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it('has a page for an incident that does not exist', () => {
    render(<IncidentSection incidentId="nope" store={inMemoryStore()} />);
    expect(screen.getByText(/no incident called “nope”/)).toBeInTheDocument();
  });
});
