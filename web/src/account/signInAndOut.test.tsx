// @vitest-environment jsdom
import {
  cleanup,
  configure,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Progress, ProgressCatalog } from '../../../shared/progress.ts';
import { App } from '../App.tsx';
import { levels } from '../catalog/levels.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { currentAddress } from '../addresses/currentAddress.ts';
import {
  continueHref,
  profileHref,
  galaxyHref,
  incidentsHref,
  learnHref,
  levelHref,
  levelListHref,
  privacyHref,
  problemHref,
  problemsHref,
  progressHref,
  reviewsHref,
  settingsHref,
} from '../addresses/hrefs.ts';
import { incidents } from '../catalog/incidents.ts';
import { problems } from '../catalog/problems.ts';
import { noProgress } from '../progress-sync/browserProgress.ts';
import { reviews } from '../catalog/reviews.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { mira } from '../test/mira.ts';
import { required } from '../test/required.ts';
import type { Session } from './session.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await Promise.all([
    import('../bug-hunt/BugHunt.tsx'),
    import('../continue/ContinueScreen.tsx'),
    import('../incidents/IncidentsScreen.tsx'),
    import('../learn/LearnSection.tsx'),
    import('../privacy/PrivacyScreen.tsx'),
    import('../progress/ProgressScreen.tsx'),
    import('../profile/ProfileScreen.tsx'),
    import('../problems/ProblemsScreen.tsx'),
    import('../reviews/ReviewsScreen.tsx'),
    import('../problems/ProblemSection.tsx'),
  ]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  goTo('');
});

interface ApiState {
  progress?: Progress;
  canSignOut?: boolean;
}

/** The site at an address, with an API that answers with this session and saved progress. */
function openSite(
  address: string,
  session: Session | null,
  { progress = noProgress, canSignOut = true }: ApiState = {},
) {
  const catalog: ProgressCatalog = {
    levels: Object.keys(progress.bestScores),
    galaxies: progress.openedGalaxies,
    problems: progress.solvedProblems,
  };
  const answers: Record<string, unknown> = {
    '/api/session': session,
    '/api/progress': { ...progress, playerId: 42, lastResetId: 'first' },
    '/progress-catalog.json': catalog,
  };
  vi.stubGlobal('fetch', async (path: string) =>
    path === '/api/sign-out'
      ? new Response(null, { status: canSignOut ? 204 : 503 })
      : Response.json(answers[path]),
  );
  window.history.replaceState(null, '', address);
  return render(<App />);
}

const level = required(levels[0], 'a Level');
const javaLevel = required(
  levels.find(({ language }) => language === 'java'),
  'a Java Level',
);
const problem = required(problems[0], 'a Problem');
const incident = required(incidents[0], 'an incident');
const review = required(reviews[0], 'a code review');
const signedOut: Session = { signInWith: ['github', 'google'], player: null };
const signedIn: Session = {
  ...signedOut,
  player: mira,
};

describe('signing in', () => {
  it('opens a dialog with each way to sign in, which come back to the page it’s on', async () => {
    const user = userEvent.setup();
    const { container } = openSite(learnHref, signedOut);
    await user.click(await screen.findByRole('button', { name: 'Sign in' }));

    const dialog = within(screen.getByRole('dialog', { name: 'Sign in' }));
    const github = dialog.getByRole('button', { name: 'Continue with GitHub' });
    expect(github).toHaveAttribute('formaction', '/api/sign-in');
    expect(dialog.getByRole('button', { name: 'Continue with Google' })).toHaveAttribute(
      'formaction',
      '/api/sign-in/google',
    );
    const form = github.closest('form');
    expect(form).toHaveAttribute('method', 'post');
    expect(new FormData(form ?? undefined).get('page')).toBe(learnHref);
    expect(dialog.getByRole('link', { name: 'What we store' })).toHaveAttribute(
      'href',
      privacyHref,
    );
    await expectNoAxeViolations(container);
  });

  it.each([
    ['Progress', progressHref, 'Sign in to play on any device'],
    ['Continue', continueHref, 'Sign in'],
    ['Profile', profileHref, 'Sign in'],
  ])('opens the same dialog from %s', async (_, address, name) => {
    const user = userEvent.setup();
    const { container } = openSite(address, signedOut);
    const page = within(screen.getByRole('main'));
    await user.click(await page.findByRole('button', { name }));

    expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeInTheDocument();
    expect(page.queryByRole('button', { name: /GitHub/ })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('closes when the player goes to read what we store', async () => {
    const user = userEvent.setup();
    openSite(learnHref, signedOut);
    await user.click(await screen.findByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('link', { name: 'What we store' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says so when signing in failed, and only once', async () => {
    const user = userEvent.setup();
    const { container } = openSite(`/?sign-in=failed${learnHref.slice(1)}`, signedOut);

    const dialog = await screen.findByRole('dialog', { name: 'Sign in' });
    expect(dialog).toHaveAccessibleDescription(/^Signing in didn’t work\./);
    expect(currentAddress()).toBe(learnHref);
    expect(window.location.search).toBe('');
    await expectNoAxeViolations(container);

    await user.click(within(dialog).getByRole('button', { name: 'Not now' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.queryByText(/^Signing in didn’t work\./)).not.toBeInTheDocument();
  });

  it.each([
    ['on a bug that isn’t solved yet', levelHref(level.id), {}, true],
    ['on a bug that’s solved', levelHref(level.id), { [level.id]: 80 }, false],
    ['on a page that keeps what’s half done', problemHref(problem.id), {}, false],
  ])('says what starts over: %s', async (_, address, bestScores, startsOver) => {
    const user = userEvent.setup();
    const { container } = openSite(address, signedOut);
    const opener = await screen.findByRole('button', { name: 'Sign in' });
    persistBestScores(window.localStorage, bestScores);
    await user.click(opener);

    const dialog = within(screen.getByRole('dialog', { name: 'Sign in' }));
    const warning = dialog.queryByText(/^This bug starts over when you come back\./);
    expect(warning !== null).toBe(startsOver);
    await expectNoAxeViolations(container);
  });

  it.each([
    ['the map', galaxyHref('java'), javaLevel.id, /^Best: 90\/100$/],
    ['the list of bugs', levelListHref, level.id, /You’ve solved 1 of/],
    ['the incidents', incidentsHref, incident.id, /^Resolved, 90\/100$/],
    ['the code reviews', reviewsHref, review.id, /^Best: 90\/100$/],
  ])('shows the account’s scores on %s when they arrive', async (_, address, id, text) => {
    openSite(address, signedIn, { progress: { ...noProgress, bestScores: { [id]: 90 } } });
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it('shows the account’s solved problems on the list when they arrive', async () => {
    openSite(problemsHref, signedIn, { progress: { ...noProgress, solvedProblems: [problem.id] } });
    await screen.findByRole('heading', { level: 1, name: 'Problems' });
    const row = await screen.findByRole('link', { name: new RegExp(problem.title) });
    expect(row).toHaveTextContent(/Solved/);
  });

  it.each<[string, Session | null]>([
    ['the site has no way to', { signInWith: [], player: null }],
    ['the API can’t be reached', null],
  ])('isn’t offered when %s', async (_, session) => {
    openSite(learnHref, session);
    await screen.findByRole('heading', { level: 1, name: 'Learn' });
    expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument();
  });
});

describe('the menu under the player’s name', () => {
  it('leads to the player’s pages, and has Sign out', async () => {
    const { container } = openSite(learnHref, signedIn);

    const opener = await screen.findByRole('button', { name: 'Signed in as mira-dev' });
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    const menu = openMenu();
    expect(opener).toHaveAttribute('popovertarget', menu.id);
    const links = within(menu).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Continue', continueHref],
      ['Profile', profileHref],
      ['Progress', progressHref],
      ['Settings', settingsHref],
    ]);
    expect(within(menu).getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['a page to read', learnHref],
    ['something to solve', levelHref(level.id)],
  ])('signs out by going back to how it was, on %s', async (_, address) => {
    const user = userEvent.setup();
    const { container } = openSite(address, signedIn);
    await screen.findByRole('button', { name: 'Signed in as mira-dev' });
    openMenu();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.queryByText('mira-dev')).not.toBeInTheDocument();
    expect(currentAddress()).toBe(address);
    // Only screen readers get this. Everybody else sees the name go.
    const status = screen.getByText('You’re signed out.');
    expect(status).toHaveClass('visually-hidden');
    expect(status).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('says when signing out fails, and lets the player try again', async () => {
    const user = userEvent.setup();
    const { container } = openSite(learnHref, signedIn, { canSignOut: false });
    await screen.findByRole('button', { name: 'Signed in as mira-dev' });
    const menu = openMenu();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    const message = await screen.findByText(/^Signing out didn’t work\./);
    expect(message).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
    await expectNoAxeViolations(container);

    closeMenu(menu);
    expect(message).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Signed in as mira-dev' })).toBeInTheDocument();
  });
});

/** jsdom hides popovers but can't open or close them, so these two do the browser's part. */
function openMenu(): HTMLElement {
  const menu = required(document.querySelector<HTMLElement>('.site-header__menu'), 'a menu');
  menu.style.display = 'block';
  return menu;
}

function closeMenu(menu: HTMLElement): void {
  menu.style.display = '';
  fireEvent(menu, Object.assign(createEvent('toggle', menu), { newState: 'closed' }));
}
