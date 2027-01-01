// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignInContext } from '../account/signInContext.ts';
import type { Account } from '../account/useAccount.ts';
import {
  continueHref,
  interviewPlanHref,
  levelHref,
  progressHref,
  universeHref,
} from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { lessons } from '../catalog/lessons.ts';
import { firstLevelId, levels } from '../catalog/levels.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { PlayAccessContext } from '../play-access/playAccessContext.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { mira } from '../test/mira.ts';
import { required } from '../test/required.ts';
import ContinueScreen from './ContinueScreen.tsx';
import { pickUpsFor } from './pickUp.ts';

vi.mock('./pickUp.ts', { spy: true });

window.scrollTo = vi.fn();

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type Who = Pick<Account, 'session' | 'isLookingUp' | 'saveStatus'>;

const signedOut: Who = {
  session: { signInWith: ['github'], needsAccount: false, player: null },
  isLookingUp: false,
  saveStatus: 'saving',
};
const signedIn: Who = {
  session: { signInWith: ['github'], needsAccount: false, player: { ...mira, chosenName: 'Mira' } },
  isLookingUp: false,
  saveStatus: 'saved',
};

/** Someone who opened the first bug and left. */
function returningStore() {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  return store;
}

const firstLevelTitle = levels.find(({ id }) => id === firstLevelId)?.title ?? '';
const lesson = required(lessons[0], 'a lesson');
const heading = () => screen.getByRole('heading', { level: 1 });

describe('ContinueScreen', () => {
  it('greets a signed-in player by name, and leads back to what they had open', async () => {
    const { container } = render(<ContinueScreen store={returningStore()} account={signedIn} />);
    expect(heading()).toHaveTextContent('Welcome back, Mira.');
    expect(heading()).toHaveFocus();
    expect(document.title).toBe('Continue · Debuggery');
    const card = screen.getByRole('region', { name: firstLevelTitle });
    expect(within(card).getByText('Where you left off in Bug Hunt')).toBeInTheDocument();
    expect(
      within(card).getByRole('link', { name: `Continue: ${firstLevelTitle} →` }),
    ).toHaveAttribute('href', levelHref(firstLevelId));
    expect(screen.getByRole('link', { name: 'See your progress' })).toHaveAttribute(
      'href',
      progressHref,
    );
    await expectNoAxeViolations(container);
  });

  it('leads somebody who’s signed out back too, without a greeting', async () => {
    const { container } = render(<ContinueScreen store={returningStore()} account={signedOut} />);
    expect(heading()).toHaveTextContent(/^Continue$/);
    expect(heading()).toHaveFocus();
    expect(screen.queryByText(/welcome/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: `Continue: ${firstLevelTitle} →` })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });

  it('drops the name once the player signs out', () => {
    const store = returningStore();
    const { rerender } = render(<ContinueScreen store={store} account={signedIn} />);
    rerender(<ContinueScreen store={store} account={signedOut} />);
    expect(heading()).toHaveTextContent(/^Continue$/);
  });

  it('puts an interview plan first, with what they had open under it', async () => {
    const store = returningStore();
    saveChoice(store, firstChoice);
    const { container } = render(<ContinueScreen store={store} account={signedIn} />);
    expect(screen.getByRole('link', { name: /^Continue: Backend with Java/ })).toHaveAttribute(
      'href',
      interviewPlanHref,
    );
    expect(screen.getByRole('link', { name: firstLevelTitle })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });

  it('keeps up when another tab or the account adds a solved bug', () => {
    const store = returningStore();
    const { rerender } = render(<ContinueScreen store={store} account={signedIn} />);
    persistBestScores(store, { [firstLevelId]: 80 });
    rerender(<ContinueScreen store={store} account={signedIn} />);
    expect(screen.getByText(`You’ve solved 1 of ${levels.length} bugs.`)).toBeInTheDocument();
    expect(screen.getByText('Next in Bug Hunt')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Start: / })).toBeInTheDocument();
  });

  it('leads back to the map once there’s nothing left', async () => {
    const store = returningStore();
    vi.mocked(pickUpsFor).mockReturnValueOnce([]);
    const { container } = render(<ContinueScreen store={store} account={signedIn} />);
    expect(screen.getByRole('link', { name: /Back to the map/ })).toHaveAttribute(
      'href',
      universeHref,
    );
    await expectNoAxeViolations(container);
  });

  it('welcomes a new player, and says where to start', async () => {
    const { container } = render(<ContinueScreen store={inMemoryStore()} account={signedIn} />);
    expect(heading()).toHaveTextContent('Welcome, Mira.');
    const card = screen.getByRole('region', { name: firstLevelTitle });
    expect(within(card).getByText('Start here')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: `Start: ${firstLevelTitle} →` })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });

  it('says what the page is for to somebody who’s new and signed out', async () => {
    const { container } = render(<ContinueScreen store={inMemoryStore()} account={signedOut} />);
    expect(heading()).toHaveTextContent(/^Continue$/);
    expect(screen.getByText(/this page leads you back to it/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See your progress' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: `Start: ${firstLevelTitle} →` })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads back to a lesson, when that’s all somebody has opened', () => {
    const store = inMemoryStore();
    saveLastOpened(store, { kind: 'lesson', id: lesson.id });
    render(<ContinueScreen store={store} account={signedOut} />);
    expect(heading()).toHaveTextContent(/^Continue$/);
    expect(screen.getByText('Where you left off in Lessons')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: lesson.title })).toBeInTheDocument();
  });

  describe('until it’s known who is here', () => {
    const lookingUp: Who = { session: null, isLookingUp: true, saveStatus: 'saving' };
    const catchingUp: Who = { ...signedIn, saveStatus: 'saving' };

    it('waits with the greeting, so it never changes under a player', async () => {
      const store = returningStore();
      const { container, rerender } = render(<ContinueScreen store={store} account={lookingUp} />);
      expect(screen.getByRole('status')).toHaveTextContent('Loading…');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      await expectNoAxeViolations(container);

      rerender(<ContinueScreen store={store} account={catchingUp} />);
      expect(heading()).toHaveTextContent('Welcome back, Mira.');
      expect(heading()).toHaveFocus();
    });

    it('waits for what the account has, when this browser has nothing', () => {
      const store = inMemoryStore();
      const { rerender } = render(<ContinueScreen store={store} account={catchingUp} />);
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();

      persistBestScores(store, { [firstLevelId]: 80 });
      rerender(<ContinueScreen store={store} account={signedIn} />);
      expect(heading()).toHaveTextContent('Welcome back, Mira.');
      expect(heading()).toHaveFocus();
    });

    it('doesn’t wait again each time the account saves', () => {
      const store = inMemoryStore();
      const { rerender } = render(<ContinueScreen store={store} account={signedIn} />);
      rerender(<ContinueScreen store={store} account={catchingUp} />);
      expect(heading()).toHaveTextContent('Welcome, Mira.');
    });

    it('leads back without a greeting when the API can’t be reached', () => {
      render(
        <ContinueScreen store={returningStore()} account={{ ...lookingUp, isLookingUp: false }} />,
      );
      expect(heading()).toHaveTextContent(/^Continue$/);
      expect(heading()).toHaveFocus();
    });

    it('stops waiting for an API that takes too long', () => {
      vi.useFakeTimers();
      render(<ContinueScreen store={returningStore()} account={lookingUp} />);
      act(() => vi.advanceTimersByTime(4_900));
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      act(() => vi.advanceTimersByTime(200));
      expect(heading()).toHaveTextContent(/^Continue$/);
      expect(heading()).toHaveFocus();
    });

    it('keeps its heading when the API answers late, and updates what’s under it', () => {
      vi.useFakeTimers();
      const store = inMemoryStore();
      const { rerender } = render(<ContinueScreen store={store} account={lookingUp} />);
      act(() => vi.advanceTimersByTime(5_100));
      const opened = heading();
      expect(opened).toHaveTextContent(/^Continue$/);

      rerender(<ContinueScreen store={store} account={catchingUp} />);
      persistBestScores(store, { [firstLevelId]: 80 });
      rerender(<ContinueScreen store={store} account={signedIn} />);
      expect(heading()).toBe(opened);
      expect(opened).toHaveTextContent(/^Continue$/);
      expect(opened).toHaveFocus();
      expect(screen.getByText(`You’ve solved 1 of ${levels.length} bugs.`)).toBeInTheDocument();
      expect(screen.getByText('Next in Bug Hunt')).toBeInTheDocument();
    });

    it('keeps its greeting when a player’s progress arrives late', () => {
      vi.useFakeTimers();
      const store = inMemoryStore();
      const { rerender } = render(<ContinueScreen store={store} account={catchingUp} />);
      act(() => vi.advanceTimersByTime(5_100));
      expect(heading()).toHaveTextContent('Welcome, Mira.');

      persistBestScores(store, { [firstLevelId]: 80 });
      rerender(<ContinueScreen store={store} account={signedIn} />);
      expect(heading()).toHaveTextContent('Welcome, Mira.');
      expect(heading()).toHaveFocus();
    });

    it('says so when a new browser couldn’t read the account', () => {
      render(
        <ContinueScreen store={inMemoryStore()} account={{ ...signedIn, saveStatus: 'waiting' }} />,
      );
      expect(
        screen.getByText(/^Your progress isn’t saved to your account yet/),
      ).toBeInTheDocument();
    });
  });

  describe('when playing takes an account', () => {
    const openSignedOut = (store: ClearableStore) =>
      render(
        <SignInContext
          value={{ open: vi.fn(), providers: ['github', 'google'], address: continueHref }}
        >
          <PlayAccessContext value="sign-in">
            <ContinueScreen store={store} account={signedOut} />
          </PlayAccessContext>
        </SignInContext>,
      );

    it.each([
      ['left off', returningStore, 'Where you left off in Bug Hunt', /^Sign in to go on\./],
      ['start', inMemoryStore, 'Start here', /^Sign in to start\./],
    ])(
      'asks for it on the card, and signing in leads to where they %s',
      async (_, makeStore, label, invitation) => {
        const { container } = openSignedOut(makeStore());
        expect(heading()).toHaveTextContent(/^Continue$/);
        const card = within(screen.getByRole('region', { name: firstLevelTitle }));
        expect(card.getByText(label)).toBeInTheDocument();
        expect(card.getByText(invitation)).toBeInTheDocument();
        expect(card.getByRole('button', { name: 'Continue with Google' })).toBeInTheDocument();
        const github = card.getByRole<HTMLButtonElement>('button', {
          name: 'Continue with GitHub',
        });
        expect(new FormData(github.form ?? undefined).get('page')).toBe(levelHref(firstLevelId));
        expect(card.queryByRole('link')).not.toBeInTheDocument();
        await expectNoAxeViolations(container);
      },
    );

    it('still leads back to a lesson, and to an interview plan', () => {
      const store = inMemoryStore();
      saveLastOpened(store, { kind: 'lesson', id: lesson.id });
      const { unmount } = openSignedOut(store);
      expect(screen.getByRole('link', { name: `Continue: ${lesson.title} →` })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^Continue with/ })).not.toBeInTheDocument();
      unmount();

      saveChoice(store, firstChoice);
      openSignedOut(store);
      expect(
        screen.getByRole('link', { name: /^Continue: Backend with Java/ }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^Continue with/ })).not.toBeInTheDocument();
    });
  });

  it('has no way into something to solve for a blocked player', async () => {
    const blocked: Who = {
      session: {
        signInWith: ['github'],
        needsAccount: false,
        player: { ...mira, standing: 'blocked' },
      },
      isLookingUp: false,
      saveStatus: 'limited',
    };
    const { container } = render(<ContinueScreen store={returningStore()} account={blocked} />);
    expect(screen.queryByRole('region', { name: firstLevelTitle })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^(Start|Continue)/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See your progress' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
