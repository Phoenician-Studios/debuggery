// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Session } from '../account/session.ts';
import { adminHref, feedbackHref } from '../addresses/hrefs.ts';
import { App } from '../App.tsx';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await import('./AdminSection.tsx');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  goTo('');
});

const signedOut: Session = { signInWith: ['github'], player: null };

const signedIn: Session = {
  ...signedOut,
  player: { id: 42, username: 'mira-dev', provider: 'github', signedUpAt: '2026-12-01' },
};

/** The site at an address, with an API that gives this answer to whoever asks for admin. */
function openSite(address: string, adminAnswer: () => Response, session = signedOut) {
  vi.stubGlobal('fetch', async (path: string) =>
    path === '/api/admin' ? adminAnswer() : Response.json(session),
  );
  goTo(address);
  return render(<App />);
}

const admin = () => new Response(null, { status: 204 });
const notFound = () => Response.json({ error: 'not-found' }, { status: 404 });

const hasFocus = (name: string) =>
  waitFor(() => expect(screen.getByRole('heading', { level: 1, name })).toHaveFocus());

describe('the admin page', () => {
  it('looks like an address that doesn’t exist to everyone else', async () => {
    const whatShows = async (address: string) => {
      const { container, unmount } = openSite(address, notFound);
      await hasFocus('Page not found');
      await screen.findByRole('button', { name: 'Sign in' });
      const seen = {
        // The link in the footer says which page the feedback is about.
        page: container.innerHTML.replace(feedbackHref(address), 'feedback'),
        title: document.title,
      };
      unmount();
      return seen;
    };

    expect(await whatShows(adminHref)).toEqual(await whatShows('/#/nowhere'));
  });

  it('opens for an admin', async () => {
    const { container } = openSite(adminHref, admin, signedIn);

    await hasFocus('Admin');
    expect(document.title).toBe('Admin · Debuggery');
    await expectNoAxeViolations(container);
  });

  it('can’t say who’s an admin while the API is down, so it offers to try again', async () => {
    openSite(adminHref, () => new Response(null, { status: 500 }));

    expect(
      await screen.findByRole('heading', { name: 'This page didn’t load' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });

  it('closes when the admin signs out on it', async () => {
    const user = userEvent.setup();
    openSite(adminHref, admin, signedIn);
    await screen.findByRole('heading', { level: 1, name: 'Admin' });
    await user.click(await screen.findByRole('button', { name: /mira-dev/ }));
    await user.click(screen.getByRole('button', { name: 'Sign out', hidden: true }));

    await hasFocus('Page not found');
  });

  it('has the test of the map, which says so when there’s nothing to time', async () => {
    const user = userEvent.setup();
    const { container } = openSite(adminHref, admin, signedIn);
    await hasFocus('Admin');
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    try {
      await user.click(screen.getByRole('button', { name: 'Test the map' }));
      expect(screen.getByText('Testing…')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(12_000));
      expect(screen.getByText(/couldn’t draw the map/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    await expectNoAxeViolations(container);
  });
});
