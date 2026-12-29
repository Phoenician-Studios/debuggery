// @vitest-environment jsdom
import { cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levels } from '../catalog/levels.ts';
import { inMemoryStore } from '../storage/store.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { loadMarks, saveMarks } from '../explain-it/selfMarks.ts';
import { lessonHref, pathHref } from '../addresses/hrefs.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { SuggesterForTest } from '../test/SuggesterForTest.tsx';
import { findLesson, lessonsIn } from '../catalog/lessons.ts';
import LessonSection from './LessonSection.tsx';
import { loadRead } from '../lesson-links/readLessons.ts';
import { trackIds } from '../subjects/trackIds.ts';
import { findTrack } from '../subjects/tracks.ts';

// These render the real editor, which a busy machine takes a while to load.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

const lesson = required(findLesson('references'), 'the lesson on references');

/** jsdom has no Workers, so these tests run the code right here. */
const startRun: StartRun = (project) => ({ result: runInPlace(project), stop: () => undefined });

afterEach(cleanup);

describe('Lessons', () => {
  it.each(trackIds.filter((id) => !findTrack(id).runsInBrowser))(
    'shows %s examples to read, with nothing to run',
    async (track) => {
      const [first, second] = lessonsIn(track);
      const { container } = render(
        <LessonSection lessonId={required(first, 'a lesson').id} startRun={startRun} />,
      );
      const example = within(await screen.findByRole('region', { name: 'Example 1' }));
      expect(example.getByText(/^(Prints|Result)$/)).toBeInTheDocument();
      expect(example.getAllByRole('group', { name: /^Example 1, / })).not.toEqual([]);
      expect(example.queryByRole('textbox')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^Next lesson: / })).toHaveAttribute(
        'href',
        lessonHref(required(second, 'a second lesson').id),
      );
      await expectNoAxeViolations(container);
    },
  );

  it('counts an example in several files as one', async () => {
    render(<LessonSection lessonId="spring-beans" />);
    const first = within(await screen.findByRole('region', { name: 'Example 1' }));
    expect(first.getAllByText(/\.java$/).map(({ textContent }) => textContent)).toEqual([
      'WeatherService.java',
      'LiveWeather.java',
      'TripPlanner.java',
      'TripPlannerTest.java',
    ]);
    expect(screen.getByRole('region', { name: 'Example 2' })).toBeInTheDocument();
  });

  it.each([
    ['java', /^Next in Spring Boot: /],
    ['python', /^Next in Bug Hunt: /],
  ] as const)('leads on from the last lesson about %s', async (track, name) => {
    const last = required(lessonsIn(track).at(-1), 'a lesson');
    const store = inMemoryStore();
    render(<LessonSection lessonId={last.id} store={store} />, { wrapper: SuggesterForTest });
    expect(await screen.findByText(/^That was the last lesson in /)).toBeInTheDocument();
    const next = await screen.findByRole('link', { name });
    expect(screen.queryByRole('link', { name: /^Next lesson: / })).not.toBeInTheDocument();
    await userEvent.click(next);
    expect(loadRead(store)).toEqual([last.id]);
  });

  it('goes on with the Path somebody is on, with a link to all of it', async () => {
    const store = inMemoryStore();
    saveCurrentPath(store, 'on-call');
    const { container } = render(<LessonSection lessonId="debug-reproduce" store={store} />, {
      wrapper: SuggesterForTest,
    });
    const next = await screen.findByRole('link', { name: /^Next on your path: Logging and/ });
    expect(next).toHaveAttribute('href', lessonHref('debug-look-inside'));
    expect(screen.getByRole('link', { name: 'See the whole path: On call' })).toHaveAttribute(
      'href',
      pathHref('on-call'),
    );
    await expectNoAxeViolations(container);
    await userEvent.click(next);
    expect(loadRead(store)).toEqual(['debug-reproduce']);
  });

  it('shows what an example prints, and what it prints after a run', async () => {
    const { container } = render(<LessonSection lessonId={lesson.id} startRun={startRun} />);
    const example = await screen.findByRole('region', { name: 'Example 1' });
    expect(within(example).getByText('Prints')).toBeInTheDocument();
    await userEvent.click(within(example).getByRole('button', { name: 'Run it' }));
    expect(await within(example).findByText('Your run prints')).toBeInTheDocument();
    expect(within(example).getByText("[ 'Mon', 'Wed', 'Fri' ]")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads back to its subject, on to problems and to the next lesson', async () => {
    render(<LessonSection lessonId={lesson.id} />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Try it yourself' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Next lesson: / })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← JavaScript and TypeScript' })).toHaveAttribute(
      'href',
      '/#/lessons/track/javascript/values-and-functions',
    );
  });

  it('sends the reader to a list with a bug it explains, until it’s solved', async () => {
    const store = inMemoryStore();
    const bug = 'Find a bug yourself';
    const { container } = render(<LessonSection lessonId="spring-fetching" store={store} />);
    const [first] = levels.filter(({ lessons }) => lessons.includes('spring-fetching'));
    const { title } = required(first, 'a Level about it');
    expect(await screen.findByRole('link', { name: bug })).toHaveAttribute(
      'href',
      expect.stringMatching(/\?language=java.*&progress=unsolved$/),
    );
    expect(screen.queryByText(title)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    cleanup();
    persistBestScores(store, Object.fromEntries(levels.map((level) => [level.id, 100])));
    render(<LessonSection lessonId="spring-fetching" store={store} />);
    expect(await screen.findByRole('button', { name: 'Mark as read' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: bug })).not.toBeInTheDocument();
  });

  it('remembers that a lesson is read, until told otherwise', async () => {
    const store = inMemoryStore();
    const { container } = render(<LessonSection lessonId={lesson.id} store={store} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as read' }));
    expect(screen.getByText('You’ve read this one.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    expect(document.querySelector('.track-nav [aria-current]')).toHaveTextContent(/, read$/);
    expect(loadRead(store)).toEqual([lesson.id]);

    cleanup();
    render(<LessonSection lessonId={lesson.id} store={store} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as unread' }));
    expect(loadRead(store)).toEqual([]);

    await userEvent.click(screen.getByRole('link', { name: /^Next lesson: / }));
    expect(loadRead(store)).toEqual([lesson.id]);
  });

  it('keeps how an answer went for Interview practice, once the points are open', async () => {
    const store = inMemoryStore();
    const { container } = render(<LessonSection lessonId="closures" store={store} />);
    const points = await screen.findByText('What a good answer covers');
    expect(screen.queryByText('Did you cover the points?')).not.toBeInTheDocument();

    await userEvent.click(points);
    const answer = await screen.findByRole('group', { name: 'Did you cover the points?' });
    await userEvent.click(within(answer).getByRole('button', { name: 'Ask me again later' }));
    expect(within(answer).getByRole('status')).toHaveTextContent('will ask you this one again');
    expect(loadMarks(store)).toEqual({ had: [], again: ['lesson/closures'] });
    await expectNoAxeViolations(container);

    const covered = within(answer).getByRole('button', { name: 'Yes, most of them' });
    await userEvent.click(covered);
    expect(covered).toHaveAttribute('aria-pressed', 'true');
    expect(loadMarks(store)).toEqual({ had: ['lesson/closures'], again: [] });
  });

  it('shows how the answer went last time', async () => {
    const store = inMemoryStore();
    saveMarks(store, { had: [], again: ['lesson/closures'] });
    render(<LessonSection lessonId="closures" store={store} />);
    await userEvent.click(await screen.findByText('What a good answer covers'));
    expect(await screen.findByRole('button', { name: 'Ask me again later' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('shows a drawing where the lesson asks for one', async () => {
    const { container } = render(<LessonSection lessonId="db-deadlocks" />);
    const drawing = await screen.findByRole('group', { name: /same two seats/ });
    await userEvent.click(within(drawing).getByRole('button', { name: 'Next' }));
    expect(within(drawing).getByRole('img')).toHaveAccessibleName(/leads to Seat 1 marked has/);
    await expectNoAxeViolations(container);
  });

  it('says which design step a system design lesson helps with', async () => {
    render(<LessonSection lessonId="system-api-design" />);
    expect(await screen.findByText(/Helps with step 3, API and data/)).toBeInTheDocument();
  });

  it('says so when a lesson is unknown', () => {
    render(<LessonSection lessonId="nope" />);
    expect(screen.getByText(/no lesson called “nope”/)).toBeInTheDocument();
  });
});
