// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { act, cleanup, configure, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import type { ProgressUpdate } from '../../shared/progress.ts';
import { firstChoice, saveChoice } from './interview-plan/choice.ts';
import { recordings } from './test/recordings.ts';
import { bestScoresKey, loadBestScores, persistBestScores } from './best-scores/bestScores.ts';
import { scoredChoiceKey } from './scored-rounds/scoredChoice.ts';
import {
  continueHref,
  settingsHref,
  profileHref,
  galaxyHref,
  homeHref,
  incidentsHref,
  interviewPlanHref,
  interviewPracticeHref,
  labsHref,
  learnHref,
  levelHref,
  levelListHref,
  privacyHref,
  problemsHref,
  progressHref,
  reviewsHref,
  universeHref,
} from './addresses/hrefs.ts';
import { placeOf } from './addresses/place.ts';
import { routeAt } from './addresses/route.ts';
import { Loading } from './Loading.tsx';
import { problems } from './catalog/problems.ts';
import { saveDraft } from './problem-notebook/notebook.ts';
import { noProgress } from './progress-sync/browserProgress.ts';
import { App } from './App.tsx';
import { expectNoAxeViolations } from './test/axe.ts';
import { goTo } from './test/goTo.ts';
import { guessLine } from './test/guessLine.ts';
import { mira } from './test/mira.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

// Loading a page for the first time can outlast the wait for its heading on a busy machine.
beforeAll(async () => {
  await Promise.all([
    import('./bug-hunt/BugHunt.tsx'),
    import('./continue/ContinueScreen.tsx'),
    import('./problems/ProblemSection.tsx'),
    import('./problems/ProblemsScreen.tsx'),
    import('./lessons/LessonSection.tsx'),
    import('./learn/LearnSection.tsx'),
    import('./dsa/DsaSection.tsx'),
    import('./incidents/IncidentsScreen.tsx'),
    import('./reviews/ReviewsScreen.tsx'),
    import('./blueprints/LabsScreen.tsx'),
    import('./progress/ProgressScreen.tsx'),
    import('./profile/ProfileScreen.tsx'),
    import('./profile/ProfileScreen.tsx'),
    import('./privacy/PrivacyScreen.tsx'),
    import('./visitor-feedback/FeedbackScreen.tsx'),
  ]);
});

// Somebody who plays for a score, which a new player isn't offered yet.
beforeEach(() => window.localStorage.setItem(scoredChoiceKey, 'yes'));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  goTo('');
});

async function solve(level: (typeof recordings)[number]) {
  const user = userEvent.setup();
  goTo(levelHref(level.id));
  await guessLine(
    user,
    await screen.findByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }),
  );
  await user.click(screen.getByText(level.fixes.find((fix) => fix.correct)?.summary ?? ''));
}

/** What the menu marks as open: a section, and the button it's behind if it has one. */
function markedInMenu(): (string | undefined)[] {
  const menu = screen.getByRole('navigation', { name: 'Main' });
  return [...menu.querySelectorAll('[aria-current]')].map(
    (item) => (item.querySelector('.menu-panel__name') ?? item).textContent ?? undefined,
  );
}

describe('App', () => {
  it('has the same header as the page shown while it loads', () => {
    const html = readFileSync('web/index.html', 'utf8');
    const links = (page: Document) =>
      [...page.querySelectorAll('.site-header > a, .site-header__nav > :is(a, button)')].map(
        (link) => [link.textContent.trim(), link.getAttribute('href'), link.className],
      );
    render(<App />);
    expect(links(new DOMParser().parseFromString(html, 'text/html'))).toEqual(links(document));
  });

  it.each<[address: string, heading: string, marked: string[]]>([
    [universeHref, 'Find the bug', ['Practice', 'Bug Hunt']],
    [levelListHref, 'Bug Hunt', ['Practice', 'Bug Hunt']],
    [incidentsHref, 'Incidents', ['Practice', 'Incidents']],
    [reviewsHref, 'Code review', ['Practice', 'Code review']],
    [problemsHref, 'Problems', ['Practice', 'Problems']],
    [labsHref, 'System design labs', ['Practice', 'Labs']],
    [learnHref, 'Learn', ['Learn']],
    ['/#/lessons', 'Learn', ['Learn']],
    ['/#/dsa', 'Data structures and algorithms in TypeScript', ['Learn']],
    ['/#/interviews', 'Interview practice', ['Interviews']],
    [progressHref, 'Progress', ['Progress']],
  ])('opens %s and marks its section in the menu', async (address, heading, marked) => {
    goTo(address);
    const { container } = render(<App />);
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: heading })).toHaveFocus(),
    );
    expect(markedInMenu()).toEqual(marked);
    await expectNoAxeViolations(container);
  });

  it.each<[address: string, heading: string, marked: string[]]>([
    [universeHref, 'Find the bug', ['Practice', 'Bug Hunt']],
    [levelListHref, 'Bug Hunt', ['Practice', 'Bug Hunt']],
    [incidentsHref, 'Incidents', ['Practice', 'Incidents']],
    [reviewsHref, 'Code review', ['Practice', 'Code review']],
    [labsHref, 'System design labs', ['Practice', 'Labs']],
    [progressHref, 'Progress', ['Progress']],
    [profileHref, 'Profile', []],
    [settingsHref, 'Settings', []],
    [privacyHref, 'Privacy', []],
  ])('opens %s with a slash at the end too', async (address, heading, marked) => {
    goTo(`${address}/`);
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: heading })).toHaveFocus(),
    );
    expect(markedInMenu()).toEqual(marked);
  });

  it.each<[address: string, heading: string]>([
    ['/#/bug-hunt/pagination-gap', 'The products nobody could find'],
    ['/#/galaxy/java', 'Java'],
    ['/#/interviews', 'Interview practice'],
    ['/#/interviews/plan', 'Interview plan'],
    ['/#/interviews/plan/lesson/closures', 'What is a closure, and what would you use one for?'],
    [
      '/#/interviews/questions/lesson/closures',
      'What is a closure, and what would you use one for?',
    ],
    ['/#/interviews/news-feed', 'Design a news feed'],
    ['/#/lessons/track/java', 'Java'],
    ['/#/big-o', 'Big O in TypeScript'],
    ['/#/feedback', 'Feedback'],
  ])('opens what’s at %s', async (address, heading) => {
    goTo(address);
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: heading })).toHaveFocus(),
    );
  });

  it.each([
    levelListHref,
    incidentsHref,
    reviewsHref,
    labsHref,
    learnHref,
    problemsHref,
    interviewPracticeHref,
    interviewPlanHref,
    progressHref,
    profileHref,
    settingsHref,
    privacyHref,
  ])('has the heading of %s in what stands in for it', async (address) => {
    const top = () => {
      const back = document.querySelector('.back-link');
      return {
        heading: screen.getByRole('heading', { level: 1 }).textContent,
        back: back && [back.textContent, back.getAttribute('href')],
      };
    };
    render(<Loading {...placeOf(routeAt(address)).loading} />);
    const early = top();
    cleanup();

    goTo(address);
    render(<App />);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
    expect(top()).toEqual(early);
  });

  it('has a way back from an address that leads nowhere', async () => {
    const { container } = render(<App />);
    goTo('/#/nowhere');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
      'href',
      homeHref,
    );
    await expectNoAxeViolations(container);
  });

  it('opens on the home page, and the logo leads back to it', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: 'Think like an engineer.' })).toBeInTheDocument();
    expect(container.querySelector('nav [aria-current]')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Debuggery' })).toHaveAttribute('href', homeHref);
    await expectNoAxeViolations(container);
  });

  it('leads back from the home page to the bug that was open', async () => {
    goTo(levelHref(recordings[0]?.id ?? ''));
    render(<App />);
    const title = recordings[0]?.title ?? '';
    await screen.findByRole('heading', { level: 1, name: title });
    goTo(homeHref);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Think like an engineer.');
    const back = screen.getByRole('link', { name: 'Continue where you left off →' });
    expect(back).toHaveAttribute('href', continueHref);

    goTo(continueHref);
    expect(await screen.findByRole('link', { name: `Continue: ${title} →` })).toHaveAttribute(
      'href',
      levelHref(recordings[0]?.id ?? ''),
    );
    expect(screen.getByRole('link', { name: 'Debuggery' })).toHaveAttribute('href', homeHref);
  });

  it('links to the privacy page from the map, even when nobody can sign in', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ signInWith: [], player: null })));
    goTo(universeHref);
    render(<App />);
    await screen.findByRole('heading', { name: 'Find the bug' });
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/#/privacy');
    expect(screen.queryByRole('button', { name: /Sign in/ })).not.toBeInTheDocument();
  });

  it('names the tab after the screen, on the way back too', async () => {
    render(<App />);
    expect(document.title).toBe('Debuggery');

    const [level, otherLevel] = recordings;
    const isTitled = (title: string) => waitFor(() => expect(document.title).toBe(title));
    goTo(levelHref(otherLevel?.id ?? ''));
    await isTitled(`${otherLevel?.title} · Debuggery`);
    goTo(levelHref(level?.id ?? ''));
    await isTitled(`${level?.title} · Debuggery`);
    goTo(galaxyHref('java'));
    expect(document.title).toBe('Java · Bug Hunt · Debuggery');
    goTo('/#/learn');
    await screen.findByRole('heading', { level: 1, name: 'Learn' });
    expect(document.title).toBe('Learn · Debuggery');
    goTo('/#/nowhere');
    expect(document.title).toBe('Page not found · Debuggery');
    goTo('');
    expect(document.title).toBe('Debuggery');
  });

  it('opens a bug from an old link, and gives it its new address without a step back', async () => {
    // Other sites add something before the `#` to a link that's shared there.
    window.history.replaceState(null, '', '/?from=elsewhere#/bug-hunt/coupon-regex-global');
    const steps = window.history.length;
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Every other coupon' });
    expect(window.location.href).toMatch(/\/#\/bug-hunt\/every-other-coupon$/);
    expect(window.history).toHaveLength(steps);
  });

  it('forgets scores that another tab reset, so solving a Level does not bring them back', async () => {
    const [first, second] = recordings;
    if (!first || !second) throw new Error('Test setup: needs two Levels');
    persistBestScores(window.localStorage, { [first.id]: 80 });
    render(<App />);

    persistBestScores(window.localStorage, {});
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: bestScoresKey })));
    await solve(second);

    expect(Object.keys(loadBestScores(window.localStorage))).toEqual([second.id]);
  });

  it('keeps a new score on screen after a sync when the browser has no room for it', async () => {
    const level = recordings.find(({ language }) => language === 'javascript');
    if (!level) throw new Error('Test setup: needs a Level');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    const sent: ProgressUpdate[] = [];
    vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
      if (path === '/api/session') {
        return Response.json({
          signInWith: ['github'],
          player: mira,
        });
      }
      if (path !== '/api/progress') {
        return Response.json({
          levels: recordings.map(({ id }) => id),
          galaxies: [],
          problems: [],
        });
      }
      // An account that takes the progress but hasn't merged it into its answer.
      sent.push(JSON.parse(String(init?.body)) as ProgressUpdate);
      return Response.json({ ...noProgress, playerId: 42, lastResetId: 'first' });
    });
    goTo(progressHref);
    render(<App />);
    await screen.findByText('Your progress is saved.');

    await solve(level);
    await waitFor(() => expect(sent.at(-1)?.bestScores).toHaveProperty(level.id));
    // Let the screen catch up with the finished sync.
    await act(async () => {});
    goTo(galaxyHref('javascript'));
    expect(screen.getByText(/^Best: \d+\/100$/)).toBeInTheDocument();
  });

  it('opens the privacy page', async () => {
    const { container } = render(<App />);
    goTo('/#/privacy');
    expect(await screen.findByRole('heading', { name: 'Privacy' })).toBeInTheDocument();
    expect(container.querySelector('nav [aria-current]')).not.toBeInTheDocument();
  });

  it.each([
    ['/lessons/generics', 'Generics', 'JavaScript and TypeScript'],
    ['/paths/on-call', 'On call', 'Learning path'],
    ['/problems/mailing-batches', 'Split a mailing into batches', 'TypeScript problem'],
    ['/incidents/charged-twice', 'A customer gets charged twice', 'Production incident'],
    ['/reviews/renew-a-loan', 'Let members renew a loan online', 'TypeScript code review'],
    ['/labs/ticket-sale', 'Sell 1,500 tickets to 20,000 people', 'System design lab'],
  ])('opens %s, an address of its own', async (address, name, kind) => {
    window.history.replaceState(null, '', address);
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(`${name} · ${kind} · Debuggery`));
  });

  it('opens a topic at its own address, in the language that names', async () => {
    window.history.replaceState(null, '', '/dsa/hash-map#java');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Hash maps' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^Java/ })).toBeChecked();
    await waitFor(() =>
      expect(document.title).toBe('Hash maps · Data structures and algorithms · Debuggery'),
    );
  });

  it('takes the way to the plan away when progress is reset', async () => {
    const user = userEvent.setup();
    saveChoice(window.localStorage, firstChoice);
    goTo('/#/bug-hunt');
    render(<App />);
    expect(screen.getByRole('link', { name: 'Interview Plan' })).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.queryByRole('link', { name: 'Interview Plan' })).not.toBeInTheDocument();
  });

  it('has nothing left half done after a reset', async () => {
    const user = userEvent.setup();
    const [problem] = problems;
    if (!problem) throw new Error('Test setup: needs a Problem');
    saveDraft(window.localStorage, problem.id, '// half done');
    goTo(progressHref);
    render(<App />);
    expect(await screen.findByText('Half done')).toBeInTheDocument();

    goTo(universeHref);
    await user.click(await screen.findByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    goTo(progressHref);
    await screen.findByRole('heading', { level: 1, name: 'Progress' });
    expect(screen.queryByText('Half done')).not.toBeInTheDocument();
  });

  it('opens the feedback form from a lesson, with the lesson’s address', async () => {
    window.history.replaceState(null, '', '/lessons/closures');
    render(<App />);
    // jsdom can't follow it, because leaving a lesson loads a page.
    const href = screen.getByRole('link', { name: 'Feedback' }).getAttribute('href');
    expect(href).toBe('/#/feedback/lessons/closures');
    window.history.replaceState(null, '', '/');
    goTo(href ?? '');
    const heading = await screen.findByRole('heading', { name: 'Feedback' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByText('/lessons/closures')).toBeInTheDocument();
  });
});
