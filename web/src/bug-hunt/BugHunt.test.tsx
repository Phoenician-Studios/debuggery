// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { BugHunt } from './BugHunt.tsx';
import { findLevel, levels } from './catalog.ts';
import type { KeyValueStore } from './progress.ts';
import { levelHref } from './useHashRoute.ts';
import { required } from '../test/required.ts';

const level = required(findLevel('async-foreach-total'), 'the async-foreach-total Level');
const correctFix = required(
  level.fixes.find((fix) => fix.correct),
  'a correct Fix option',
);
const wrongFix = required(
  level.fixes.find((fix) => !fix.correct),
  'a wrong Fix option',
);

function memoryStore(): KeyValueStore {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, v) => void values.set(key, v),
  };
}

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

afterEach(() => {
  cleanup();
  goTo('');
});

describe('Bug Hunt', () => {
  it('lists every Level and passes axe', async () => {
    const { container } = render(<BugHunt store={memoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Bug Hunt' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: new RegExp(level.title) })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('plays a Level from bug report to share card', async () => {
    const user = userEvent.setup();
    const store = memoryStore();
    const { container } = render(<BugHunt store={store} />);
    goTo(levelHref(level.id));

    expect(screen.getByRole('heading', { name: level.title })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: /Probe: total when returned/ }));
    expect(
      within(screen.getByRole('group', { name: /total when returned/ })).getByText('0'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Line 5:/ }));
    expect(screen.getByText(/That line is fine/)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
    );
    expect(screen.getByRole('heading', { name: 'How would you fix it?' })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: new RegExp(escape(wrongFix.summary)) }));
    expect(screen.getByText(/still fails the hidden tests/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: new RegExp(escape(correctFix.summary)) }));
    // 100 − one probe (10) − one wrong line (15) − one wrong fix (20)
    expect(screen.getByRole('heading', { name: 'Solved, 55/100' })).toBeInTheDocument();
    expect(screen.getByLabelText('Your result')).toHaveTextContent('🔍🟥🟨🟧🟩 55/100');
    await expectNoAxeViolations(container);

    goTo('#/');
    expect(screen.getByText('Best: 55/100')).toBeInTheDocument();
  });

  it.each(levels.map((each) => [each.id, each] as const))(
    'plays %s to the end with the keyboard alone',
    async (_id, eachLevel) => {
      const user = userEvent.setup();
      render(<BugHunt store={memoryStore()} />);
      goTo(levelHref(eachLevel.id));

      await pressEnterOn(
        screen.getByRole('button', { name: new RegExp(`^Line ${eachLevel.fault.line}: `) }),
        user,
      );
      const rightFix = required(
        eachLevel.fixes.find((fix) => fix.correct),
        'a correct Fix option',
      );
      await pressEnterOn(
        screen.getByRole('button', { name: new RegExp(escape(rightFix.summary)) }),
        user,
      );
      expect(screen.getByRole('heading', { name: 'Solved, 100/100' })).toBeInTheDocument();

      await pressEnterOn(screen.getByRole('button', { name: 'Copy result' }), user);
      expect(await screen.findByText(/^Copied\./)).toBeInTheDocument();
    },
  );

  it('keeps every best score for the visit even when storage refuses to save', async () => {
    const user = userEvent.setup();
    const fullStore: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    render(<BugHunt store={fullStore} />);
    for (const each of levels.slice(0, 2)) {
      goTo(levelHref(each.id));
      await solveCleanly(each, user);
    }
    goTo('#/');
    expect(screen.getAllByText('Best: 100/100')).toHaveLength(2);
  });

  it("doesn't wipe out a score another tab saved in the meantime", async () => {
    const user = userEvent.setup();
    const sharedStore = memoryStore();
    const [firstLevel, secondLevel] = [
      required(levels[0], 'a Level'),
      required(levels[1], 'a Level'),
    ];
    render(<BugHunt store={sharedStore} />);
    // Another tab solves the first Level after this one has loaded.
    sharedStore.setItem('debuggery.bug-hunt.best-scores', JSON.stringify({ [firstLevel.id]: 80 }));

    goTo(levelHref(secondLevel.id));
    await solveCleanly(secondLevel, user);

    expect(JSON.parse(sharedStore.getItem('debuggery.bug-hunt.best-scores') ?? '{}')).toEqual({
      [firstLevel.id]: 80,
      [secondLevel.id]: 100,
    });
  });

  it('says so when a Level id is unknown', () => {
    render(<BugHunt store={memoryStore()} />);
    goTo('#/bug-hunt/no-such-bug');
    expect(screen.getByText(/no bug called/)).toBeInTheDocument();
  });
});

async function solveCleanly(
  eachLevel: (typeof levels)[number],
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.click(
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
