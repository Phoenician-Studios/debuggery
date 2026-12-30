// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { incidentHref, learnHref, lessonHref } from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import type { PageKind } from '../catalog/itemId.ts';
import { loadCurrentPath } from './currentPath.ts';
import { findPath } from './paths.ts';
import PathSection from './PathSection.tsx';

let store: ClearableStore;
beforeAll(() => (window.scrollTo = vi.fn()));
beforeEach(() => (store = inMemoryStore()));
afterEach(cleanup);

/** Reads and solves everything on a Path. */
function finish(to: ClearableStore, pathId: string) {
  const ids = findPath(pathId)?.pages.map((id) => id.split(':') as [PageKind, string]) ?? [];
  const idsOf = (wanted: PageKind) => ids.flatMap(([kind, id]) => (kind === wanted ? [id] : []));
  for (const id of idsOf('lesson')) markRead(to, id, true);
  persistBestScores(to, Object.fromEntries(idsOf('incident').map((id) => [id, 80])));
}

const open = (pathId = 'on-call') => render(<PathSection pathId={pathId} store={store} />);

describe('the page of a Path', () => {
  it('says what the Path is for and how long it takes, and starts at its first page', async () => {
    const { container } = open();
    expect(screen.getByRole('heading', { name: 'On call' })).toHaveFocus();
    expect(screen.getByText(/^Work from an alert to the cause/)).toBeInTheDocument();
    expect(screen.getByText(/^20 pages · \d+\sh/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Learn' })).toHaveAttribute('href', learnHref);
    expect(screen.getByRole('link', { name: /^Start with Reproducing a bug/ })).toHaveAttribute(
      'href',
      lessonHref('debug-reproduce'),
    );
    await expectNoAxeViolations(container);
  });

  it('shows what is done, and goes on at the first page that isn’t', async () => {
    markRead(store, 'debug-reproduce', true);
    persistBestScores(store, { 'missing-boxes': 80 });
    const { container } = open();
    expect(screen.getByText(/^2 of 20 done · \d+\sh.* left$/)).toBeInTheDocument();
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(20);
    expect(rows.slice(0, 3).map((row) => row.textContent)).toEqual([
      'ReadReproducing a bugDone',
      expect.stringMatching(/^ReadLogging and breakpoints\d+ min$/),
      'InvestigateHalf the vegetable boxes never got packedDone',
    ]);
    expect(within(required(rows[2], 'the third row')).getByRole('link')).toHaveAttribute(
      'href',
      incidentHref('missing-boxes'),
    );
    expect(
      screen.getByRole('link', { name: /^Continue with Logging and breakpoints/ }),
    ).toHaveAttribute('href', lessonHref('debug-look-inside'));
    await expectNoAxeViolations(container);
  });

  it('says so when everything is done, and leads to the others', async () => {
    finish(store, 'on-call');
    const { container } = open();
    expect(screen.getByText('20 of 20 done')).toBeInTheDocument();
    expect(screen.getByText(/You’ve done all of it/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Continue with/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose another path' })).toHaveAttribute(
      'href',
      learnHref,
    );
    await expectNoAxeViolations(container);
  });

  it.each([/^Start with/, 'Reproducing a bug', 'Half the vegetable boxes never got packed'])(
    'is the Path somebody is on once they follow “%s”',
    async (name) => {
      open();
      expect(loadCurrentPath(store)).toBeNull();
      await userEvent.click(screen.getByRole('link', { name }));
      expect(loadCurrentPath(store)).toBe('on-call');
    },
  );

  it.each([
    ['middle button', '[MouseMiddle]'],
    ['menu of the right one', '[MouseRight]'],
  ])(
    'is also the one they’re on when they open a page in another tab with the %s',
    async (_, keys) => {
      open();
      const link = screen.getByRole('link', { name: 'Reproducing a bug' });
      await userEvent.pointer({ keys, target: link });
      expect(loadCurrentPath(store)).toBe('on-call');
    },
  );

  it('notices what was finished in another tab, and before coming back to the page', () => {
    open();
    markRead(store, 'debug-reproduce', true);
    act(() => void window.dispatchEvent(new Event('storage')));
    expect(screen.getByText(/^1 of 20 done/)).toBeInTheDocument();
    // The browser brings the page back as it was left, without running it again.
    markRead(store, 'debug-look-inside', true);
    act(() => void window.dispatchEvent(new Event('pageshow')));
    expect(screen.getByText(/^2 of 20 done/)).toBeInTheDocument();
  });

  it('says so when there is no Path at the address', async () => {
    const { container } = open('nope');
    expect(screen.getByText(/There’s no path called “nope”/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', learnHref);
    await expectNoAxeViolations(container);
  });
});
