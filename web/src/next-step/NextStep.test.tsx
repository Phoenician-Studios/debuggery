// @vitest-environment jsdom
import { renderToString } from 'react-dom/server';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SaveInvitation } from '../account/SaveInvitation.tsx';
import { SignInContext } from '../account/signInContext.ts';
import { persistBestScores, practicedScore } from '../best-scores/bestScores.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { NextStep } from './NextStep.tsx';
import type { Suggest, Suggestion } from './suggestion.ts';
import { SuggesterContext, type Suggester } from './suggesterContext.ts';

afterEach(cleanup);

const inList = { label: 'Next incident: Slow today', href: '/#/incidents/slow-today' };
const elsewhere = { label: 'Next in Bug Hunt: The missing page', href: '/#/bug-hunt/missing-page' };
const inPlan = { label: 'Next in your plan: Joins', href: '/lessons/db-joins' };
const invitation = { name: 'Save your progress' };

function storeWith(...solved: string[]) {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(solved.map((id) => [id, practicedScore])));
  return store;
}

function suggesterWith({ hasOwnOrder = false, found = elsewhere as Suggestion }): Suggester {
  return {
    hasOwnOrder: () => hasOwnOrder,
    load: () => Promise.resolve(() => found),
    soFar: () => undefined,
  };
}

const openIn = (suggester: Suggester, next: Suggestion | undefined) =>
  render(
    <SuggesterContext value={suggester}>
      <NextStep
        store={inMemoryStore()}
        currentId="incident:charged-twice"
        inList={next}
        finished="You’ve resolved every incident."
      />
    </SuggesterContext>,
  );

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

  it('leads somewhere else after the last one, once what finds it is here', async () => {
    const { container } = openIn(suggesterWith({ found: elsewhere }), undefined);
    expect(screen.getByText('You’ve resolved every incident.')).toBeInTheDocument();
    const link = await screen.findByRole('link', { name: 'Next in Bug Hunt: The missing page →' });
    expect(link).toHaveAttribute('href', elsewhere.href);
    await expectNoAxeViolations(container);
  });

  it('leads to Progress after the last one when that can’t be downloaded', async () => {
    const offline = { ...suggesterWith({}), load: () => Promise.reject(new Error('offline')) };
    openIn(offline, undefined);
    expect(await screen.findByRole('link', { name: 'See your progress →' })).toBeInTheDocument();
  });

  it('downloads nothing while the list says enough', () => {
    const load = vi.fn(() => Promise.resolve(() => elsewhere));
    openIn({ ...suggesterWith({}), load }, inList);
    expect(screen.getByRole('link', { name: /^Next incident/ })).toBeInTheDocument();
    expect(load).not.toHaveBeenCalled();
  });

  it('asks further for somebody with an interview plan, and keeps the list until then', async () => {
    openIn(suggesterWith({ hasOwnOrder: true, found: inPlan }), inList);
    expect(screen.getByRole('link', { name: /^Next incident/ })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /^Next in your plan/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Next incident/ })).not.toBeInTheDocument();
  });

  it('has a link to the whole Path under it for somebody on one', async () => {
    const whole = { label: 'See the whole path: On call', href: '/paths/on-call' };
    const found = { label: 'Next on your path: Joins', href: '/lessons/db-joins', whole };
    const { container } = openIn(suggesterWith({ hasOwnOrder: true, found }), inList);
    const next = await screen.findByRole('link', { name: 'Next on your path: Joins →' });
    const link = screen.getByRole('link', { name: whole.label });
    expect(link).toHaveAttribute('href', whole.href);
    expect(next.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await expectNoAxeViolations(container);
  });

  it('is in a page that the build writes, as somebody new would see it', () => {
    const store = storeWith('pagination-gap');
    const suggest = vi.fn<Suggest>(() => elsewhere);
    const html = renderToString(
      <SuggesterContext value={{ ...suggesterWith({}), soFar: () => suggest }}>
        <NextStep
          store={store}
          currentId="topic:trie"
          inList={undefined}
          finished="The last one."
        />
      </SuggesterContext>,
    );
    expect(html).toContain(`href="${elsewhere.href}"`);
    const [asked] = required(suggest.mock.calls[0], 'a call');
    expect(asked).not.toBe(store);
    expect(asked.keys()).toEqual([]);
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
