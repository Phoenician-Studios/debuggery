// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Recording } from '../levels/recording.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { SuggesterForTest } from '../test/SuggesterForTest.tsx';
import { levelHref, pathHref } from '../addresses/hrefs.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { inMemoryStore } from '../storage/store.ts';
import { faultLine } from './faultLine.ts';
import { newRound, type RoundState } from './round.ts';
import { SolvedPanel } from './SolvedPanel.tsx';

const level = required(
  recordings.find(({ id }) => id === 'coupon-regex-global'),
  'the Level about coupons',
);
const cleanRound: RoundState = {
  ...newRound,
  stage: 'solved',
  moves: ['right-line', 'right-fix'],
};

const renderPanel = (
  round: RoundState = cleanRound,
  shown: Recording = level,
  store = inMemoryStore(),
) =>
  render(
    <SolvedPanel
      isScored
      isFirstBug={false}
      level={shown}
      round={round}
      next={null}
      store={store}
      onScoredChange={() => undefined}
    />,
    { wrapper: SuggesterForTest },
  );

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('SolvedPanel', () => {
  it('shows the line with the bug and the fix that worked', async () => {
    const { container } = renderPanel();
    const fix = required(
      level.fixes.find(({ correct }) => correct),
      'a correct Fix option',
    );
    const code = [...container.querySelectorAll('.bug-and-fix code')].map((el) => el.textContent);
    expect(code).toEqual([faultLine(level), fix.snippet]);
    expect(screen.getByText(fix.summary)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('names the term to know, or lists the topics when the Level has none', async () => {
    const definition = 'A boundary is one too high or one too low.';
    const named = { ...level, pattern: { name: 'Off-by-one error', definition } };
    const { container } = renderPanel(cleanRound, named);
    expect(screen.getByText('Term to know: Off-by-one error.')).toBeInTheDocument();
    expect(screen.getByText(definition)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Topics' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
    cleanup();

    renderPanel(cleanRound, { ...level, pattern: undefined });
    expect(screen.getByRole('heading', { name: 'Topics' })).toBeInTheDocument();
    expect(screen.getByText(level.topics.join(', '))).toBeInTheDocument();
    expect(screen.queryByText(/^Term to know/)).not.toBeInTheDocument();
  });

  it('leads somewhere else after the last bug', async () => {
    renderPanel();
    expect(screen.getByText('You’ve solved every bug.')).toBeInTheDocument();
    expect(
      await screen.findByRole('link', { name: /^Next in / }, { timeout: 20_000 }),
    ).toBeInTheDocument();
  }, 30_000);

  it('goes on with the Path somebody is on, with a link to all of it', async () => {
    const onPath = required(
      recordings.find(({ id }) => id === 'async-foreach-total'),
      'a Level on the Path',
    );
    const store = inMemoryStore();
    saveCurrentPath(store, 'race-conditions');
    const { container } = renderPanel(cleanRound, onPath, store);
    expect(
      await screen.findByRole('link', { name: /^Next on your path: / }, { timeout: 20_000 }),
    ).toHaveAttribute('href', levelHref('stale-search-results'));
    expect(screen.getByRole('link', { name: /^See the whole path: / })).toHaveAttribute(
      'href',
      pathHref('race-conditions'),
    );
    await expectNoAxeViolations(container);
  }, 30_000);

  it.each([
    ['async-foreach-total', 'stale-search-results'],
    ['stale-search-results', undefined],
  ])(
    'offers a score after %s only for the bug the Path has next',
    async (id, nextId) => {
      const store = inMemoryStore();
      saveCurrentPath(store, 'race-conditions');
      render(
        <SolvedPanel
          isScored={false}
          isFirstBug={false}
          level={required(
            recordings.find((each) => each.id === id),
            'a Level on the Path',
          )}
          round={cleanRound}
          next={{ kind: 'star', level }}
          store={store}
          onScoredChange={() => undefined}
        />,
        { wrapper: SuggesterForTest },
      );
      await screen.findByRole('link', { name: /^Next on your path: / }, { timeout: 20_000 });
      const scored = screen.queryByRole('link', { name: 'Or play the next one for a score' });
      expect(scored?.getAttribute('href')).toBe(nextId && levelHref(nextId));
    },
    30_000,
  );

  it('has a way to say something is wrong with the Level', () => {
    renderPanel();
    expect(screen.getByRole('link', { name: 'Something wrong with this one?' })).toHaveAttribute(
      'href',
      '/#/feedback/bug-hunt/every-other-coupon',
    );
  });

  it('says when nothing cost any points', () => {
    renderPanel();
    expect(screen.getByRole('heading', { name: 'Solved, 100/100' })).toHaveFocus();
    expect(screen.getByText('Nothing inspected, no wrong guesses.')).toBeInTheDocument();
  });

  it('explains a score that would have been lower than the least a solve is worth', () => {
    renderPanel({ ...cleanRound, wrongFixIds: ['a', 'b', 'c', 'd', 'e'] });
    expect(screen.getByRole('heading', { name: 'Solved, 10/100' })).toBeInTheDocument();
    expect(
      screen.getByText('5 wrong fixes −100 · Solving it is always worth 10'),
    ).toBeInTheDocument();
  });

  it('copies the whole share text, and shows it when copying fails', async () => {
    const user = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce();
    renderPanel();
    const result = screen.getByLabelText('Your result');
    expect(result.textContent).toBe('🟨🟩 100/100');

    await user.click(screen.getByRole('button', { name: 'Copy result' }));
    expect(copy).toHaveBeenCalledWith(expect.stringContaining(level.title));
    expect(copy).toHaveBeenCalledWith(expect.stringMatching(/\/#\/bug-hunt\/every-other-coupon$/));
    expect(within(document.body).getByText(/^Copied\./)).toBeInTheDocument();

    copy.mockRejectedValueOnce(new Error('Not allowed'));
    await user.click(screen.getByRole('button', { name: 'Copy result' }));
    expect(result).toHaveTextContent(level.title);
  });
});
