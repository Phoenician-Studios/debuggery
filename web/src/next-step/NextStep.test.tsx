// @vitest-environment jsdom
import { renderToString } from 'react-dom/server';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { SaveInvitation } from '../account/SaveInvitation.tsx';
import { SignInContext } from '../account/signInContext.ts';
import { persistBestScores, practicedScore } from '../best-scores/bestScores.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { loadSuggest } from './loadSuggest.ts';
import { NextStep } from './NextStep.tsx';

// It loads the titles of everything on the site, which takes seconds on a busy machine.
beforeAll(async () => {
  await import('./suggest.ts');
}, 30_000);
afterEach(cleanup);

const inList = { label: 'Next incident: Slow today', href: '/#/incidents/slow-today' };
const invitation = { name: 'Save your progress' };

function storeWith(...solved: string[]) {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(solved.map((id) => [id, practicedScore])));
  return store;
}

function open({
  store = inMemoryStore(),
  next = inList as typeof inList | undefined,
  openSignIn = vi.fn() as (() => void) | null,
}: {
  store?: ClearableStore;
  next?: typeof inList | undefined;
  openSignIn?: (() => void) | null;
} = {}) {
  return render(
    <SignInContext value={openSignIn}>
      <NextStep
        store={store}
        currentId="incident:charged-twice"
        inList={next}
        finished="You’ve resolved every incident."
      >
        <p>The lesson behind it</p>
        <SaveInvitation store={store} currentId="incident:charged-twice" />
      </NextStep>
    </SignInContext>,
  );
}

describe('the next step', () => {
  it('leads to the next one in the list, with what builds on this one after it', async () => {
    const { container } = open();
    const link = screen.getByRole('link', { name: /^Next incident: Slow today/ });
    expect(link).toHaveAttribute('href', inList.href);
    const related = screen.getByText('The lesson behind it');
    expect(link.compareDocumentPosition(related)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.queryByText(/every incident/)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads somewhere else after the last one', async () => {
    const { container } = render(
      <NextStep
        store={inMemoryStore()}
        currentId="incident:charged-twice"
        inList={undefined}
        finished="You’ve resolved every incident."
      />,
    );
    expect(screen.getByText('You’ve resolved every incident.')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /^Next in Bug Hunt: / })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('is in a page that the build writes, as somebody new would see it', async () => {
    const { suggest } = await import('./suggest.ts');
    await loadSuggest();
    const html = renderToString(
      <NextStep
        store={storeWith('pagination-gap')}
        currentId="topic:trie"
        inList={undefined}
        finished="That was the last one."
      />,
    );
    const forSomebodyNew = suggest(inMemoryStore(), 'topic:trie', undefined);
    expect(html).toContain(`href="${forSomebodyNew.href}"`);
  });

  it('goes on with the interview plan of somebody who has one', async () => {
    const store = inMemoryStore();
    saveChoice(store, firstChoice);
    render(<NextStep store={store} currentId="lesson:db-indexes" inList={inList} finished="" />);
    expect(await screen.findByRole('link', { name: /plan/ })).toBeInTheDocument();
  });
});

describe('the invitation to sign in', () => {
  it('waits for the third thing solved, counting this one', () => {
    open({ store: storeWith('pagination-gap', 'charged-twice') });
    expect(screen.queryByRole('complementary', invitation)).not.toBeInTheDocument();
    cleanup();
    open({ store: storeWith('pagination-gap', 'price-range-sort') });
    expect(screen.getByRole('complementary', invitation)).toBeInTheDocument();
  });

  it('opens the sign-in dialog, and takes no focus by itself', async () => {
    const openSignIn = vi.fn();
    const { container } = open({ store: storeWith('a', 'b', 'c'), openSignIn });
    expect(document.body).toHaveFocus();
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(openSignIn).toHaveBeenCalledOnce();
  });

  it('never comes back after a no', async () => {
    const store = storeWith('a', 'b', 'c');
    const { container } = open({ store });
    await userEvent.click(screen.getByRole('button', { name: 'No thanks' }));
    expect(screen.queryByRole('complementary', invitation)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveFocus();
    await expectNoAxeViolations(container);
    cleanup();
    open({ store });
    expect(screen.queryByRole('complementary', invitation)).not.toBeInTheDocument();
  });

  it('isn’t there for somebody signed in', () => {
    const store = storeWith('a', 'b', 'c');
    open({ store, openSignIn: null });
    expect(screen.queryByRole('complementary', invitation)).not.toBeInTheDocument();
  });
});
