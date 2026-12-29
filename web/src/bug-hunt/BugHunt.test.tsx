// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { missPhrase } from '../miss/miss.ts';
import {
  galaxyHref,
  homeHref,
  levelHref,
  levelListHref,
  trackHref,
  universeHref,
} from '../addresses/hrefs.ts';
import { saveSolved } from '../problem-notebook/notebook.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { chooseElsewhere } from '../test/chooseElsewhere.ts';
import { countedPlays } from '../test/countedPlays.ts';
import { goTo } from '../test/goTo.ts';
import { guessLine } from '../test/guessLine.ts';
import { openInspectMenu } from '../test/inspectMenu.ts';
import { BugHuntHere } from '../test/BugHuntHere.tsx';
import { recordings } from '../test/recordings.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { loadBestScores, persistBestScores } from '../best-scores/bestScores.ts';
import { saveIsScored, scoredChoiceKey } from '../scored-rounds/scoredChoice.ts';
import { required } from '../test/required.ts';
import { setWindowWidth } from '../test/windowWidth.ts';

const level = required(
  recordings.find(({ id }) => id === 'async-foreach-total'),
  'the async-foreach-total Level',
);
const correctFix = required(
  level.fixes.find((fix) => fix.correct),
  'a correct Fix option',
);
const wrongFix = required(
  level.fixes.find((fix) => !fix.correct),
  'a wrong Fix option',
);

/** For the rounds that are about the score. Someone new would start by practicing. */
function scoringStore() {
  const store = inMemoryStore();
  saveIsScored(store, true);
  return store;
}

beforeEach(() => goTo(universeHref));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  goTo('');
});

describe('Bug Hunt', () => {
  it('counts a Level once it’s started and once it’s solved, in practice too', async () => {
    const plays = countedPlays();
    const user = userEvent.setup();
    render(<BugHuntHere store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    expect(plays).toEqual([]);

    await user.click(
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    expect(plays).toEqual([{ item: level.id, event: 'start' }]);

    await user.click(screen.getByRole('button', { name: /is the problem$/ }));
    await user.click(screen.getByRole('button', { name: new RegExp(`^${correctFix.summary}`) }));
    expect(plays).toEqual([
      { item: level.id, event: 'start' },
      { item: level.id, event: 'solve' },
    ]);
  });

  it('counts a Probe as the start of a Level', async () => {
    const plays = countedPlays();
    render(<BugHuntHere store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    await userEvent.click(
      within(openInspectMenu()).getByRole('button', { name: /Inspect total when returned/ }),
    );
    expect(plays).toEqual([{ item: level.id, event: 'start' }]);
  });

  it('lists the values beside the code, and marks the line of the one pointed at', async () => {
    setWindowWidth(90);
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const code = required(container.querySelector('.code-file'), 'the code');
    const values = screen.getByRole('region', { name: 'Values from the run' });
    const entries = () => within(values).getAllByRole('listitem');
    expect(entries()[0]).toHaveTextContent('warehouse and its count');
    expect(entries()[0]).toHaveTextContent('just before line 9');
    expect(within(code as HTMLElement).queryByText(/warehouse and its count/)).toBeNull();
    expect(values).toHaveTextContent('Each one costs 10 points.');

    await user.hover(required(entries()[1], 'the second value'));
    expect(container.querySelector('.code-line--pointed')).toHaveTextContent(/^11 /);
    await user.unhover(required(entries()[1], 'the second value'));
    expect(container.querySelector('.code-line--pointed')).toBeNull();

    const inspect = within(values).getByRole('button', {
      name: 'Inspect total when returned −10',
    });
    await pressEnterOn(inspect, user);
    const opened = within(values).getByRole('group', { name: 'Inspected: total when returned' });
    expect(opened).toHaveTextContent(/step \d+ 0$/);
    expect(opened).toHaveFocus();
    expect(container.querySelector('.code-line--pointed')).toHaveTextContent(/^11 /);
    expect(within(code as HTMLElement).queryByText('total when returned')).toBeNull();
    expect(screen.getByText('90')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('keeps the values in the list while the bug is fixed, then shows them all at their lines', async () => {
    setWindowWidth(90);
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    await user.click(screen.getByRole('button', { name: /^Inspect total when returned/ }));
    await guessLine(
      user,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    const values = screen.getByRole('region', { name: 'Values from the run' });
    expect(within(values).getByRole('group', { name: /total when returned/ })).toBeInTheDocument();
    await user.click(within(values).getByRole('button', { name: /^Inspect warehouse/ }));
    expect(screen.getByText('80')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));
    expect(screen.getByRole('heading', { name: 'Solved, 80/100' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Values from the run' })).toBeNull();
    const code = required(container.querySelector<HTMLElement>('.code-file'), 'the code');
    expect(within(code).getAllByRole('group', { name: /^Inspected: / })).toHaveLength(
      level.probes.length,
    );
    expect(container.querySelector('.code-line--pointed')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('offers the values from one button under the code in a narrower window', async () => {
    setWindowWidth(75);
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const code = required(container.querySelector<HTMLElement>('.code-file'), 'the code');
    const bar = screen.getByRole('group', { name: 'Your guess' });
    expect(within(bar).getByRole('button', { name: 'Inspect a value −10 points' })).toBeEnabled();
    expect(within(code).queryByText(/Inspect/)).toBeNull();
    await expectNoAxeViolations(container);

    const choices = openInspectMenu();
    expect(choices).toHaveAccessibleName('Values you can inspect');
    await expectNoAxeViolations(container);
    await user.click(
      within(choices).getByRole('button', {
        name: 'Inspect total when returned just before line 11 −10',
      }),
    );
    const opened = within(code).getByRole('group', { name: 'Inspected: total when returned' });
    expect(opened).toHaveFocus();
    expect(opened).toHaveAccessibleDescription(/^step \d+ 0$/);
    expect(opened.closest('li')).toHaveTextContent(/11 return total;$/);
    expect(screen.getByText('90')).toBeInTheDocument();
    expect(within(choices).queryByRole('button', { name: /total when returned/ })).toBeNull();
    await expectNoAxeViolations(container);

    for (const { label } of level.probes.filter(({ label }) => label !== 'total when returned')) {
      await user.click(
        within(choices).getByRole('button', { name: new RegExp(`^Inspect ${escape(label)}`) }),
      );
    }
    expect(within(bar).queryByRole('button', { name: /^Inspect a value/ })).toBeNull();
  });

  it('charges for a value once, also when the window changes and while the bug is fixed', async () => {
    setWindowWidth(90);
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const code = () => required(container.querySelector<HTMLElement>('.code-file'), 'the code');
    const inspected = { name: 'Inspected: total when returned' };
    await user.click(screen.getByRole('button', { name: /^Inspect total when returned/ }));
    const line = screen.getByRole('button', { name: /^Line 5:/ });
    line.focus();

    act(() => setWindowWidth(60));
    expect(within(code()).getByRole('group', inspected)).toBeInTheDocument();
    expect(line).toHaveFocus();
    const stillClosed = within(openInspectMenu()).getAllByRole('button');
    expect(stillClosed).toHaveLength(level.probes.length - 1);
    expect(screen.getByText('90')).toBeInTheDocument();

    await guessLine(
      user,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    const values = screen.getByRole('region', { name: 'Values from the run' });
    expect(within(values).getByRole('group', inspected)).toBeInTheDocument();
    expect(screen.getAllByRole('group', inspected)).toHaveLength(1);
    // The list comes after the code here, because the desk has no room for it.
    expect(code().compareDocumentPosition(values) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expectNoAxeViolations(container);

    act(() => setWindowWidth(90));
    expect(screen.getAllByRole('group', inspected)).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));
    expect(screen.getByRole('heading', { name: 'Solved, 90/100' })).toBeInTheDocument();
  });

  it('plays a Level from bug report to share card', async () => {
    const user = userEvent.setup();
    const store = scoringStore();
    const { container } = render(<BugHuntHere store={store} />);
    goTo(levelHref(level.id));

    expect(screen.getByRole('heading', { name: level.title })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(
      within(openInspectMenu()).getByRole('button', { name: /Inspect total when returned/ }),
    );
    expect(
      within(screen.getByRole('group', { name: /total when returned/ })).getByText('0'),
    ).toBeInTheDocument();

    // The number and the code are read as two words, and nothing says it's the bug.
    const line = screen.getByRole('button', {
      name: `Line 5: ${level.files[0]?.lines[4]?.trim()}`,
    });
    expect(line).toHaveTextContent(/^5 \S/);
    await guessLine(user, line);
    expect(screen.getByText(/That isn’t the line that causes it/)).toBeInTheDocument();

    await guessLine(
      user,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    expect(screen.getByRole('heading', { name: 'How would you fix it?' })).toHaveFocus();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: new RegExp(escape(wrongFix.summary)) }));
    expect(screen.getByText(/still fails the hidden tests/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));
    // 100 − one probe (10) − one wrong line (15) − one wrong fix (20)
    expect(screen.getByRole('heading', { name: 'Solved, 55/100' })).toHaveFocus();
    expect(
      screen.getByText('1 value inspected −10 · 1 wrong line −15 · 1 wrong fix −20'),
    ).toBeInTheDocument();
    expect(screen.getByText(correctFix.summary)).toBeInTheDocument();
    expect(screen.getByLabelText('Your result')).toHaveTextContent('🔍🟥🟨🟧🟩 55/100');
    await expectNoAxeViolations(container);

    goTo(galaxyHref('javascript'));
    expect(screen.getByText('Best: 55/100')).toBeInTheDocument();
  });

  it.each(recordings.map((each) => [each.id, each] as const))(
    'plays %s to the end with the keyboard alone',
    async (_id, eachLevel) => {
      const user = userEvent.setup();
      render(<BugHuntHere store={scoringStore()} />);
      goTo(levelHref(eachLevel.id));

      // Line numbers repeat across files, so look only inside the file with the bug.
      const faultFile = required(
        screen.getByText(eachLevel.fault.file, { selector: 'figcaption *' }).closest('figure'),
        'the faulty file',
      );
      await pressEnterOn(
        within(faultFile).getByRole('button', {
          name: new RegExp(`^Line ${eachLevel.fault.line}: `),
        }),
        user,
      );
      expect(screen.getByRole('button', { name: confirmName(eachLevel.fault.line) })).toHaveFocus();
      await user.keyboard('{Enter}');
      const rightFix = required(
        eachLevel.fixes.find((fix) => fix.correct),
        'a correct Fix option',
      );
      const pickTab = screen.queryByRole('tab', { name: 'Pick a fix' });
      if (pickTab?.getAttribute('aria-selected') === 'false') {
        await user.tab();
        await user.keyboard('{ArrowRight}');
        expect(pickTab).toHaveFocus();
      }
      await pressEnterOn(
        screen.getByRole('button', { name: new RegExp(escape(rightFix.summary)) }),
        user,
      );
      expect(screen.getByRole('heading', { name: 'Solved, 100/100' })).toBeInTheDocument();

      await pressEnterOn(screen.getByRole('button', { name: 'Copy result' }), user);
      expect(await screen.findByText(/^Copied\./)).toBeInTheDocument();
    },
  );

  it('counts a line only once the player confirms it', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const lineFive = screen.getByRole('button', { name: /^Line 5:/ });
    const faultyLine = screen.getByRole('button', {
      name: new RegExp(`^Line ${level.fault.line}:`),
    });

    await user.click(faultyLine);
    expect(faultyLine).toHaveAttribute('aria-pressed', 'true');
    await user.click(lineFive);
    expect(lineFive).toHaveAttribute('aria-pressed', 'true');
    expect(faultyLine).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/That isn’t the line that causes it/)).not.toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Practice' })).toBeEnabled();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(lineFive).toHaveFocus();
    expect(lineFive).toHaveAttribute('aria-pressed', 'false');

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: confirmName(5) })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(lineFive).toHaveFocus();
    await user.click(lineFive);
    await user.keyboard('{Escape}');
    expect(lineFive).toHaveAttribute('aria-pressed', 'false');
    await user.click(lineFive);
    await user.click(lineFive);
    expect(screen.queryByRole('button', { name: confirmName(5) })).not.toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();

    await guessLine(user, lineFive);
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Your guess' })).toHaveFocus();
  });

  it('lets someone new practice: nothing costs points, and the star still lights', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    // The choice comes after the first solved bug.
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(screen.getByText('Practice, not scored')).toBeInTheDocument();

    await user.click(
      within(openInspectMenu()).getByRole('button', { name: /Inspect total when returned/ }),
    );
    expect(screen.getByText(/^Value shown\. Steps count/)).toBeInTheDocument();
    await guessLine(user, screen.getByRole('button', { name: /^Line 5:/ }));
    await guessLine(
      user,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    await user.click(screen.getByRole('button', { name: new RegExp(escape(wrongFix.summary)) }));
    expect(container).not.toHaveTextContent(/−\d|points|\/100/);

    await user.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));
    expect(screen.getByRole('heading', { name: 'Solved' })).toHaveFocus();
    expect(screen.queryByLabelText('Your result')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    expect(screen.getByText('That’s your first bug.')).toBeInTheDocument();
    expect(screen.getByText(/^From now on you can also play for a score/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Or play the next one for a score' }));
    goTo(galaxyHref('javascript'));
    expect(screen.getByRole('list', { name: 'Stars by difficulty' })).toHaveTextContent(
      /1 of \d+ solved/,
    );
    expect(screen.getByText('Solved in practice')).toBeInTheDocument();
    goTo(levelHref('pagination-gap'));
    expect(screen.getByRole('radio', { name: 'For a score' })).toBeChecked();
  });

  it('names the topics and the term to know only once the bug is found, because they hint at it', async () => {
    const user = userEvent.setup();
    render(<BugHuntHere store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    const { name } = required(level.pattern, 'the Pattern');
    expect(screen.queryByText(new RegExp(level.topics.join(', '), 'i'))).not.toBeInTheDocument();
    expect(screen.queryByText(new RegExp(name, 'i'))).not.toBeInTheDocument();
    await solveCleanly(level, user);
    expect(screen.getByText(`Term to know: ${name}.`)).toBeInTheDocument();
  });

  it('follows a choice made elsewhere until the first move', async () => {
    const store = inMemoryStore();
    const { container } = render(<BugHuntHere store={store} />);
    goTo(levelHref(level.id));
    expect(screen.getByText('Practice, not scored')).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    chooseElsewhere(store, true);
    expect(screen.getByText(/^Score if you solve it now/)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'For a score' })).toBeChecked();
    await expectNoAxeViolations(container);

    await userEvent.click(
      within(openInspectMenu()).getByRole('button', { name: /Inspect total when returned/ }),
    );
    chooseElsewhere(store, false);
    expect(screen.getByText(/^Score if you solve it now/)).toBeInTheDocument();
  });

  it('keeps a best score when the Level is practiced later', async () => {
    const user = userEvent.setup();
    const store = scoringStore();
    persistBestScores(store, { [level.id]: 70 });
    render(<BugHuntHere store={store} />);
    goTo(levelHref(level.id));
    await user.click(screen.getByRole('radio', { name: 'Practice' }));
    await solveCleanly(level, user);
    expect(loadBestScores(store)).toEqual({ [level.id]: 70 });
  });

  it('keeps every best score for the visit even when storage refuses to save', async () => {
    const user = userEvent.setup();
    const fullStore: ClearableStore = {
      ...inMemoryStore(),
      getItem: (key) => (key === scoredChoiceKey ? 'yes' : null),
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    render(<BugHuntHere store={fullStore} />);
    for (const each of recordings.filter(({ language }) => language === 'javascript').slice(0, 2)) {
      goTo(levelHref(each.id));
      await solveCleanly(each, user);
    }
    goTo(galaxyHref('javascript'));
    expect(screen.getAllByText('Best: 100/100')).toHaveLength(2);
  });

  it("doesn't wipe out a score another tab saved in the meantime", async () => {
    const user = userEvent.setup();
    const sharedStore = scoringStore();
    const [firstLevel, secondLevel] = [
      required(recordings[0], 'a Level'),
      required(recordings[1], 'a Level'),
    ];
    render(<BugHuntHere store={sharedStore} />);
    // Another tab solves the first Level after this one has loaded.
    sharedStore.setItem('debuggery.bug-hunt.best-scores', JSON.stringify({ [firstLevel.id]: 80 }));

    goTo(levelHref(secondLevel.id));
    await solveCleanly(secondLevel, user);

    expect(JSON.parse(sharedStore.getItem('debuggery.bug-hunt.best-scores') ?? '{}')).toEqual({
      [firstLevel.id]: 80,
      [secondLevel.id]: 100,
    });
  });

  it('replaces the reply after every move, even when the words are the same', async () => {
    const user = userEvent.setup();
    render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const [firstWrong, secondWrong] = screen
      .getAllByRole('button', { name: /^Line \d+:/ })
      .filter((line) => !line.getAttribute('aria-label')?.startsWith(`Line ${level.fault.line}:`));

    await guessLine(user, required(firstWrong, 'a wrong line'));
    const firstReply = screen.getByText(/That isn’t the line that causes it/);
    await guessLine(user, required(secondWrong, 'a second wrong line'));

    expect(firstReply).not.toBeInTheDocument();
    expect(
      within(guessReply()).getByText(/That isn’t the line that causes it/),
    ).toBeInTheDocument();
  });

  it('answers a reasonable wrong line and charges less for it', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    const pagination = required(
      recordings.find(({ id }) => id === 'pagination-gap'),
      'the pagination-gap Level',
    );
    const lead = required(pagination.leads?.[0], 'a lead');
    goTo(levelHref(pagination.id));

    expect(screen.getByText(/or 5 if there was good reason to suspect it/)).toBeInTheDocument();
    await guessLine(user, screen.getByRole('button', { name: new RegExp(`^Line ${lead.line}:`) }));
    expect(guessReply()).toHaveTextContent(`Not quite. −5. ${lead.reply}`);
    expect(screen.getByText('95')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('asks what the debuggery this is on the second miss, then says something kind', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo(levelHref(level.id));
    const wrongLines = screen
      .getAllByRole('button', { name: /^Line \d+:/ })
      .filter((line) => !line.getAttribute('aria-label')?.startsWith(`Line ${level.fault.line}:`));
    const reply = guessReply();

    await guessLine(user, required(wrongLines[0], 'a wrong line'));
    expect(reply).not.toHaveTextContent(missPhrase);
    expect(reply).not.toHaveTextContent('Stuck?');
    await guessLine(user, required(wrongLines[1], 'a second wrong line'));
    expect(reply).toHaveTextContent(missPhrase);
    expect(reply).toHaveTextContent('It happens to everyone.');
    await expectNoAxeViolations(container);
    await guessLine(user, required(wrongLines[2], 'a third wrong line'));
    expect(reply).not.toHaveTextContent(missPhrase);
    expect(within(reply).getByRole('link', { name: 'Learn how to find a bug' })).toHaveAttribute(
      'href',
      trackHref('debugging'),
    );
  });

  it('shows a newly lit star up close once, then the whole galaxy', () => {
    vi.useFakeTimers();
    const matchMedia = vi
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (media) => Object.assign(new EventTarget(), { media, matches: false }) as MediaQueryList,
      );
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    const shownView = () => container.querySelector('.galaxy-map')?.getAttribute('data-view');
    goTo(levelHref(level.id));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }));
    fireEvent.click(screen.getByRole('button', { name: confirmName(level.fault.line) }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));

    goTo(galaxyHref('javascript'));
    expect(shownView()).toBe('constellation');
    act(() => void vi.advanceTimersByTime(5000));
    expect(shownView()).toBe('galaxy');

    goTo(levelHref(level.id));
    goTo(galaxyHref('javascript'));
    expect(shownView()).toBe('galaxy');
    matchMedia.mockRestore();
    vi.useRealTimers();
  });

  it('offers a reset as soon as a sync brings something to reset', async () => {
    const store = inMemoryStore();
    const { rerender } = render(<BugHuntHere store={store} storeVersion={0} />);
    // The reset is downloaded after the map, so give it the time to arrive and stay hidden.
    await act(async () => void (await import('./ResetProgress.tsx')));
    expect(screen.queryByRole('button', { name: 'Reset my progress' })).not.toBeInTheDocument();

    saveSolved(store, 'first-to-last');
    rerender(<BugHuntHere store={store} storeVersion={1} />);
    expect(await screen.findByRole('button', { name: 'Reset my progress' })).toBeInTheDocument();
  });

  it('leads to the bugs before and after it in its galaxy, before and after solving it', async () => {
    const store = inMemoryStore();
    render(<BugHuntHere store={store} />);
    goTo(levelHref(level.id));
    const nav = screen.getByRole('navigation', { name: 'JavaScript & TypeScript' });
    const hrefs = () =>
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'));
    const before = hrefs();
    expect(before).toHaveLength(3);
    expect(before[0]).toBe(galaxyHref('javascript'));

    const buggyLine = screen.getByRole('button', {
      name: new RegExp(`^Line ${level.fault.line}:`),
    });
    await guessLine(userEvent, buggyLine);
    await userEvent.click(
      screen.getByRole('button', { name: new RegExp(`^${correctFix.summary}`) }),
    );
    expect(hrefs()).toEqual(before);

    await userEvent.click(within(nav).getByRole('button', { name: /show the list$/ }));
    const list = await screen.findByRole('dialog', { name: 'JavaScript & TypeScript' });
    expect(within(list).getByRole('link', { current: 'page' })).toHaveTextContent(
      `${level.title}${level.difficulty}Solved`,
    );

    goTo(required(before[2], 'the next bug'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: `Previous: ${level.title}` })).toHaveAttribute(
      'href',
      levelHref(level.id),
    );
  });

  it('says so when a Level id is unknown', () => {
    render(<BugHuntHere store={scoringStore()} />);
    goTo('/#/bug-hunt/no-such-bug');
    expect(screen.getByText(/no bug called/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All bugs' })).toHaveAttribute('href', levelListHref);
  });

  it('has a way back from a galaxy that does not exist', async () => {
    const { container } = render(<BugHuntHere store={scoringStore()} />);
    goTo('/#/galaxy/no-such-galaxy');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
      'href',
      homeHref,
    );
    await expectNoAxeViolations(container);
  });
});

/** The reply shows with the button that asked for it. */
const guessReply = () =>
  within(screen.getByRole('group', { name: 'Your guess' })).getByRole('status');

const confirmName = (line: number) => `Line ${line} is the problem`;

async function solveCleanly(
  eachLevel: (typeof recordings)[number],
  user: ReturnType<typeof userEvent.setup>,
) {
  await guessLine(
    user,
    screen.getByRole('button', { name: new RegExp(`^Line ${eachLevel.fault.line}: `) }),
  );
  const rightFix = required(
    eachLevel.fixes.find((fix) => fix.correct),
    'a correct Fix option',
  );
  await user.click(screen.getByRole('button', { name: new RegExp(escape(rightFix.summary)) }));
}

async function pressEnterOn(element: HTMLElement, user: ReturnType<typeof userEvent.setup>) {
  element.focus();
  expect(element).toHaveFocus();
  await user.keyboard('{Enter}');
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
