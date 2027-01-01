// @vitest-environment jsdom
import { act, cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  feedbackHref,
  levelHref,
  privacyHref,
  progressHref,
  universeHref,
} from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { loadSolved } from '../problem-notebook/notebook.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { mira } from '../test/mira.ts';
import { openSite, signedIn } from '../test/openSite.tsx';
import type { Player } from './session.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  goTo('');
});

const openAs = (standing: Player['standing'], address: string) =>
  openSite(address, { ...signedIn, player: { ...mira, standing } }, () => undefined);

const catalog = { levels: [], galaxies: [], problems: ['mailing-batches'] };
const saved = {
  playerId: mira.id,
  lastResetId: 'first',
  bestScores: {},
  openedGalaxies: [],
  solvedProblems: ['mailing-batches'],
  standing: 'read-only',
};

describe('a limited account', () => {
  it('reads on every page that it’s read-only, and how to reach us', async () => {
    const { container } = openAs('read-only', privacyHref);

    const notice = within(await screen.findByRole('region', { name: 'Your account is read-only' }));
    expect(notice.getByText(/nothing new is saved to it/)).toBeVisible();
    expect(notice.getByRole('link', { name: 'write to us' })).toHaveAttribute(
      'href',
      feedbackHref(),
    );
    await expectNoAxeViolations(container);
  });

  it('sees what’s saved, without a claim that more will be', async () => {
    openSite(progressHref, { ...signedIn, player: { ...mira, standing: 'read-only' } }, (path) => {
      if (path === '/progress-catalog.json') return Response.json(catalog);
      if (path === '/api/progress') return Response.json(saved);
      return undefined;
    });
    expect(await screen.findByText(/^Nothing new is saved to your account\./)).toBeVisible();
    await waitFor(() => expect([...loadSolved(window.localStorage)]).toEqual(['mailing-batches']));
  });
});

describe('a blocked account', () => {
  it('can read a bug’s report and not play it', async () => {
    const paths: string[] = [];
    const { container } = openSite(
      levelHref('cart-map-json'),
      { ...signedIn, player: { ...mira, standing: 'blocked' } },
      (path) => {
        paths.push(path);
        return undefined;
      },
    );
    expect(await screen.findByRole('region', { name: 'Your account is blocked' })).toBeVisible();
    // The page shows the title and the sign while the bug still loads, so the report comes first.
    const report = await screen.findByRole('region', { name: 'Bug report' });
    expect(within(report).getByText(/their cart empties/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'The cart that emptied itself' })).toBeVisible();
    expect(screen.getByText('You can’t play while your account is blocked.')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Run/ })).not.toBeInTheDocument();
    expect(paths).not.toContain('/api/progress');
    expect(paths).not.toContain('/api/plays');
    await expectNoAxeViolations(container);
  });

  it('isn’t offered a reset with the bugs, because the account wouldn’t be cleared', async () => {
    persistBestScores(window.localStorage, { 'cart-map-json': 80 });
    openAs('blocked', universeHref);
    expect(await screen.findByRole('region', { name: 'Your account is blocked' })).toBeVisible();
    await import('../bug-hunt/ResetProgress.tsx');
    await act(async () => undefined);
    expect(screen.queryByRole('button', { name: 'Reset my progress' })).not.toBeInTheDocument();
  });

  it('finds out on a page that was open already', async () => {
    let standing: Player['standing'] = 'active';
    openSite(privacyHref, signedIn, (path) => {
      if (path === '/progress-catalog.json') return Response.json(catalog);
      if (path !== '/api/progress') {
        return Response.json({ ...signedIn, player: { ...mira, standing } });
      }
      standing = 'blocked';
      return Response.json({ error: 'blocked' }, { status: 403 });
    });
    expect(await screen.findByRole('region', { name: 'Your account is blocked' })).toBeVisible();
  });
});
