// @vitest-environment jsdom
import { act, cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Session } from '../account/session.ts';
import {
  blueprintHref,
  homeHref,
  incidentHref,
  learnHref,
  lessonHref,
  levelHref,
  privacyHref,
  problemHref,
  problemsHref,
  reviewHref,
  topicHref,
} from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { incidents } from '../catalog/incidents.ts';
import { levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';
import { topics } from '../catalog/topics.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { mira } from '../test/mira.ts';
import { openSite, signedIn, signedOut } from '../test/openSite.tsx';
import { required } from '../test/required.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 3_000 });

beforeAll(async () => {
  await Promise.all([
    import('../bug-hunt/BugHunt.tsx'),
    import('../blueprints/BlueprintSection.tsx'),
    import('../dsa/DsaSection.tsx'),
    import('../incidents/IncidentSection.tsx'),
    import('../lessons/LessonSection.tsx'),
    import('../problems/ProblemSection.tsx'),
    import('../reviews/ReviewSection.tsx'),
  ]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  goTo('');
});

const visitor: Session = { ...signedOut, signInWith: ['github', 'google'], needsAccount: true };
const player: Session = { ...signedIn, needsAccount: true };

const problem = required(problems[0], 'a Problem');
const level = required(levels[0], 'a Level');
const nextLevel = required(levels[1], 'another Level');
const incident = required(incidents[0], 'an incident');
const review = required(reviews[0], 'a code review');
const topic = required(topics[0], 'a topic');
const lab = required(blueprints[0], 'a lab');

/** The ways to sign in, once the page is there. While a bug loads, its stand-in has them already. */
async function invitation() {
  await waitFor(() => {
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });
  return screen.findByRole('region', { name: 'Sign in to play' });
}
const findRun = () => screen.findByRole('button', { name: 'Run the tests' });

/** An answer from the API that the test gives when it's time. */
function answerLater() {
  let resolve: (answer: Response) => void = () => undefined;
  const promise = new Promise<Response>((settle) => (resolve = settle));
  return { promise, resolve };
}

describe('without an account', () => {
  it.each([
    ['a bug', levelHref(level.id), level.title, []],
    ['an incident', incidentHref(incident.id), incident.title, []],
    ['a code review', reviewHref(review.id), review.title, []],
    ['a problem', problemHref(problem.id), problem.title, ['Show a hint (3 left)']],
    ['a lab', blueprintHref(lab.id), lab.title, ['Next: Rough numbers', 'Next: API and data']],
  ])(
    '%s is there to read, with the ways to sign in where the work is',
    async (_, address, title, readOn) => {
      const { container } = openSite(address, visitor, () => undefined);
      const panel = within(await invitation());

      expect(screen.getByRole('heading', { level: 1, name: title })).toBeVisible();
      const github = panel.getByRole('button', { name: 'Continue with GitHub' });
      expect(github).toHaveAttribute('formaction', '/api/sign-in');
      expect(new FormData(github.closest('form') ?? undefined).get('page')).toBe(address);
      expect(panel.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
      // What goes on with the brief stays, and so does the way to the others. There's nothing else
      // to press or fill in.
      const controls = container.querySelectorAll(
        'main :is(button, input:not([type=hidden]), select, textarea):not(nav *)',
      );
      expect([...controls].map((control) => control.textContent)).toEqual([
        ...readOn,
        'Continue with GitHub',
        'Continue with Google',
      ]);
      await expectNoAxeViolations(container);
    },
  );

  it('says that what’s solved in this browser joins the account', async () => {
    persistBestScores(window.localStorage, { [level.id]: 80 });
    openSite(problemHref(problem.id), visitor, () => undefined);
    expect(await invitation()).toHaveTextContent(/What you’ve solved in this browser is added/);
  });

  it.each([
    ['the home page', homeHref],
    ['Learn', learnHref],
    ['the list of problems', problemsHref],
    ['Privacy', privacyHref],
  ])('%s stays open', async (_, address) => {
    openSite(address, visitor, () => undefined);
    await screen.findByRole('button', { name: 'Sign in' });
    expect(await screen.findByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Sign in to play' })).not.toBeInTheDocument();
  });
});

describe('an example to run', () => {
  it.each([
    ['in a lesson', lessonHref('closures')],
    ['about a data structure', topicHref(topic, 'typescript')],
  ])('can be read without an account %s, and says what running it takes', async (_, address) => {
    const user = userEvent.setup();
    const { container } = openSite(address, visitor, () => undefined);
    const [signIn] = await screen.findAllByRole('button', { name: 'Sign in to run it' });
    const example = within(required(signIn?.closest('section'), 'an example'));

    expect(example.getByRole('group', { name: /, code$/ })).toBeVisible();
    expect(example.getByText('Prints')).toBeVisible();
    expect(
      example.getByText('With an account, you can change this code and run it.'),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(required(signIn, 'the button'));
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('can be read by a blocked account', async () => {
    const blocked = { ...player, player: { ...mira, standing: 'blocked' as const } };
    openSite(lessonHref('closures'), blocked, () => undefined);
    const [note] = await screen.findAllByText('You can’t run code while your account is blocked.');
    const example = within(required(note?.closest('section'), 'an example'));
    expect(example.getByRole('group', { name: /, code$/ })).toBeVisible();
    expect(example.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('until the API has answered', () => {
  const openWithoutAnswer = () => {
    const session = answerLater();
    openSite(problemHref(problem.id), visitor, (path) =>
      path === '/api/session' ? session.promise : undefined,
    );
    return () => act(async () => session.resolve(Response.json(visitor)));
  };

  it('shows the work, in case they have an account', async () => {
    const answer = openWithoutAnswer();
    expect(await findRun()).toBeVisible();
    await answer();
    expect(await invitation()).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Run the tests' })).not.toBeInTheDocument();
  });

  it('leaves the work to somebody who has been at it for a while by then', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const answer = openWithoutAnswer();
      await findRun();
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      await answer();
      await screen.findByRole('button', { name: 'Sign in' });
      expect(await findRun()).toBeVisible();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('an API that can’t be asked', () => {
  it.each([
    ['is down', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['fails', () => Promise.resolve(new Response(null, { status: 503 }))],
  ])('doesn’t keep anybody from playing when it %s, or take it back later', async (_, answer) => {
    let isBack = false;
    openSite(problemHref(problem.id), visitor, () => (isBack ? undefined : answer()));
    expect(await findRun()).toBeVisible();

    isBack = true;
    await act(async () => void window.dispatchEvent(new Event('online')));
    await screen.findByRole('button', { name: 'Sign in' });
    expect(await findRun()).toBeVisible();
  });

  it('lets a visitor play who was asked to sign in while it still worked', async () => {
    let isDown = false;
    openSite(problemHref(problem.id), visitor, () =>
      isDown ? new Response(null, { status: 503 }) : undefined,
    );
    expect(await invitation()).toBeVisible();

    isDown = true;
    await act(async () => void window.dispatchEvent(new Event('online')));
    expect(await findRun()).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument();
  });
});

describe('with an account', () => {
  it('there’s everything to play', async () => {
    openSite(problemHref(problem.id), player, () => undefined);
    await screen.findByRole('button', { name: 'Signed in as mira-dev' });
    expect(await findRun()).toBeVisible();
  });

  it('the work stays when the session runs out, until the player goes somewhere else', async () => {
    const saving = answerLater();
    openSite(levelHref(level.id), player, (path) => {
      if (path === '/progress-catalog.json') {
        return Response.json({ levels: [], galaxies: [], problems: [] });
      }
      return path === '/api/progress' ? saving.promise : undefined;
    });
    await screen.findByRole('button', { name: 'Signed in as mira-dev' });
    await act(async () => saving.resolve(Response.json({ error: 'signed-out' }, { status: 401 })));
    await screen.findByRole('button', { name: 'Sign in' });
    expect(await screen.findByText(/^Select a line/)).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Sign in to play' })).not.toBeInTheDocument();

    goTo(levelHref(nextLevel.id));
    expect(await invitation()).toBeVisible();
  });
});
