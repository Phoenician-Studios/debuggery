// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import { missPhrase } from '../miss/miss.ts';
import userEvent from '@testing-library/user-event';
import { EditorView } from '@codemirror/view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { lessons, lessonsIn } from '../lessons/catalog.ts';
import { loadRead } from '../lessons/readLessons.ts';
import { findTrack, trackIds } from '../lessons/tracks.ts';
import { problems } from '../problems/catalog.ts';
import type { RunResult } from '../runner/project.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { TypeChecker } from '../typecheck/startTypeChecker.ts';
import ProblemsScreen from '../problems/ProblemsScreen.tsx';
import { expectNoAxeViolations } from '../test/axe.ts';
import { wholeProblems } from '../test/problems.ts';
import { required } from '../test/required.ts';
import PracticeSection from './PracticeSection.tsx';

// These render the real editor and wait for real pauses in typing, which a busy machine stretches.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

const problem = required(
  wholeProblems.find(({ id }) => id === 'connect-once'),
  'the connect-once problem',
);
const lesson = required(lessons[0], 'a lesson');

/** jsdom has no Workers, so these tests run the code right here. */
const startRun: StartRun = (project) => ({ result: runInPlace(project), stop: () => undefined });

const answerWith =
  (result: RunResult): StartRun =>
  () => ({ result: Promise.resolve(result), stop: () => undefined });

function type(code: string) {
  const content = screen.getByRole('textbox', { name: 'Your code' });
  const view = required(EditorView.findFromDOM(content), 'the editor');
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }));
}

const editorText = () => screen.getByRole('textbox', { name: 'Your code' }).textContent;
const runTests = () => userEvent.click(screen.getByRole('button', { name: 'Run the tests' }));

afterEach(cleanup);

describe('Problems', () => {
  it('lists every problem and marks the solved ones', async () => {
    const store = inMemoryStore();
    store.setItem('debuggery.problems.solved', JSON.stringify([problem.id]));
    const { container } = render(<ProblemsScreen store={store} />);

    expect(screen.getByRole('heading', { name: 'Problems' })).toHaveFocus();
    expect(screen.getByText(`1 of ${problems.length} solved`)).toBeInTheDocument();
    const solvedLink = screen.getByRole('link', { name: new RegExp(problem.title) });
    expect(within(solvedLink).getByText('Solved')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says what to try after a failed run, and asks what the debuggery it is once', async () => {
    const route = { screen: 'problem', problemId: problem.id } as const;
    const { container } = render(
      <PracticeSection route={route} store={inMemoryStore()} startRun={startRun} />,
    );
    for (const hasPhrase of [false, true, false]) {
      await runTests();
      expect(await screen.findByText(/That’s normal early on/)).toBeInTheDocument();
      expect(screen.queryByText(missPhrase) !== null).toBe(hasPhrase);
      await expectNoAxeViolations(container);
    }
  });

  it('takes a problem from the starter code to solved, and remembers it', async () => {
    const store = inMemoryStore();
    const route = { screen: 'problem', problemId: problem.id } as const;
    const { container, unmount } = render(
      <PracticeSection route={route} store={store} startRun={startRun} />,
    );
    await expectNoAxeViolations(container);

    await runTests();
    expect(await screen.findByText(/^\d of \d tests fail\.$/)).toBeInTheDocument();
    expect(screen.getAllByText(/Not written yet/).length).toBeGreaterThan(1);
    await expectNoAxeViolations(container);

    type(problem.solution);
    await runTests();
    expect(await screen.findByText(/^All \d tests pass\.$/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Next: / })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    unmount();
    render(<PracticeSection route={route} store={store} startRun={startRun} />);
    expect(editorText()).toContain('finished ??=');
    cleanup();
    render(<ProblemsScreen store={store} />);
    expect(screen.getByText('Solved')).toBeInTheDocument();
  });

  it('shows type errors without getting in the way of the tests', async () => {
    const error = { from: 0, to: 5, line: 1, message: "Type 'string' is not assignable." };
    const check = vi.fn<TypeChecker['check']>(async (code) => (code === 'wrong' ? [error] : []));
    const stop = vi.fn();
    const startTypeChecker = vi.fn(() => ({ check, stop }));
    const { container, unmount } = render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
        startRun={startRun}
        startTypeChecker={startTypeChecker}
      />,
    );
    const types = within(screen.getByRole('region', { name: 'Type errors' }));
    type('fine');
    expect(await types.findByText('No type errors.')).toBeInTheDocument();

    type('wron');
    type('wrong');
    expect(await types.findByText(/^TypeScript found 1 error\./)).toBeInTheDocument();
    expect(types.getByRole('listitem')).toHaveTextContent(`Line 1 ${error.message}`);
    // The editor underlines it in an effect, which can come just after the list appears.
    await waitFor(() =>
      expect(container.querySelector('.cm-lintRange-error')).toHaveTextContent('wrong'),
    );
    expect(check).not.toHaveBeenCalledWith('wron');
    await expectNoAxeViolations(container);

    await runTests();
    expect(await screen.findByText("Your code didn't run.")).toBeInTheDocument();
    expect(startTypeChecker).toHaveBeenCalledOnce();
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it('leaves the type checker alone until the first edit', async () => {
    vi.useFakeTimers();
    try {
      const startTypeChecker = vi.fn(() => ({
        check: () => new Promise<never>(() => undefined),
        stop: () => undefined,
      }));
      render(
        <PracticeSection
          route={{ screen: 'problem', problemId: problem.id }}
          store={inMemoryStore()}
          startTypeChecker={startTypeChecker}
        />,
      );
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      expect(startTypeChecker).not.toHaveBeenCalled();
      expect(screen.getByText('Type errors show here once you start typing.')).toBeInTheDocument();

      type('edited');
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      expect(startTypeChecker).toHaveBeenCalledOnce();
      expect(screen.getByText('Loading the type checker…')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("says so when the type checker doesn't load, and still runs the tests", async () => {
    const { container } = render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
        startRun={startRun}
        startTypeChecker={() => ({
          check: () => Promise.reject(new Error('Offline')),
          stop: () => undefined,
        })}
      />,
    );
    type(`${problem.starter}\n`);
    expect(await screen.findByText(/^The type checker didn’t load\./)).toBeInTheDocument();
    await runTests();
    expect(await screen.findByText(/^\d of \d tests fail\.$/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('puts the starter code back on request', async () => {
    render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
        startRun={startRun}
      />,
    );
    const startOver = screen.getByRole('button', { name: 'Start over' });
    expect(startOver).toBeDisabled();
    type('// all wrong');
    await userEvent.click(startOver);
    expect(editorText()).toContain('Not written yet');
  });

  it('shows hints one at a time', async () => {
    render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
      />,
    );
    const hints = screen.getByRole('region', { name: 'Hints' });
    for (let shown = 1; shown <= problem.hints.length; shown += 1) {
      await userEvent.click(within(hints).getByRole('button'));
      expect(within(hints).getAllByRole('listitem')).toHaveLength(shown);
    }
    expect(within(hints).queryByRole('button')).not.toBeInTheDocument();
  });

  it.each<[string, RunResult, RegExp]>([
    [
      'code that does not parse',
      { logs: [], tests: [], outcome: { kind: 'crashed', message: 'Unexpected token', place: { path: 'solution.ts', line: 3 } } }, // prettier-ignore
      /Line 3: Unexpected token/,
    ],
    [
      'code that never finishes',
      { logs: ['still here'], tests: [], outcome: { kind: 'timed-out', seconds: 5, during: 'loops' } }, // prettier-ignore
      /Stopped after 5 seconds during “loops”/,
    ],
  ])('explains %s', async (_name, result, message) => {
    const { container } = render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
        startRun={answerWith(result)}
      />,
    );
    await runTests();
    expect(await screen.findByText(message)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('drops an earlier run when a new one starts', async () => {
    const stop = vi.fn();
    render(
      <PracticeSection
        route={{ screen: 'problem', problemId: problem.id }}
        store={inMemoryStore()}
        startRun={() => ({ result: new Promise(() => undefined), stop })}
      />,
    );
    await runTests();
    expect(screen.getByText('Running…')).toBeInTheDocument();
    expect(stop).not.toHaveBeenCalled();
    await runTests();
    expect(stop).toHaveBeenCalledOnce();
  });

  it('says so when a problem is unknown', () => {
    render(<PracticeSection route={{ screen: 'problem', problemId: 'nope' }} />);
    expect(screen.getByText(/no problem called “nope”/)).toBeInTheDocument();
  });
});

describe('Lessons', () => {
  it.each(trackIds.filter((id) => !findTrack(id).runsInBrowser))(
    'shows %s examples to read, with nothing to run',
    async (track) => {
      const [first, second] = lessonsIn(track);
      const { container } = render(
        <PracticeSection
          route={{ screen: 'lesson', lessonId: required(first, 'a lesson').id }}
          startRun={startRun}
        />,
      );
      const example = within(await screen.findByRole('region', { name: 'Example 1' }));
      expect(example.getByText('Prints')).toBeInTheDocument();
      expect(example.getByRole('group', { name: 'Example 1, code' })).toBeInTheDocument();
      expect(example.queryByRole('textbox')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^Next lesson: / })).toHaveAttribute(
        'href',
        `#/lessons/${required(second, 'a second lesson').id}`,
      );
      await expectNoAxeViolations(container);
    },
  );

  it('ends each track without a next lesson', async () => {
    const last = required(lessonsIn('javascript').at(-1), 'a lesson');
    render(<PracticeSection route={{ screen: 'lesson', lessonId: last.id }} />);
    await screen.findByRole('heading', { name: last.title });
    expect(screen.queryByRole('link', { name: /^Next lesson: / })).not.toBeInTheDocument();
  });

  it('shows what an example prints, and what it prints after a run', async () => {
    const { container } = render(
      <PracticeSection route={{ screen: 'lesson', lessonId: lesson.id }} startRun={startRun} />,
    );
    const example = await screen.findByRole('region', { name: 'Example 1' });
    expect(within(example).getByText('Prints')).toBeInTheDocument();
    await userEvent.click(within(example).getByRole('button', { name: 'Run it' }));
    expect(await within(example).findByText('Your run prints')).toBeInTheDocument();
    expect(within(example).getByText("[ 'Mon', 'Wed', 'Fri' ]")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads back to its subject, on to problems and to the next lesson', async () => {
    render(<PracticeSection route={{ screen: 'lesson', lessonId: lesson.id }} />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Try it yourself' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Next lesson: / })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← JavaScript and TypeScript' })).toHaveAttribute(
      'href',
      '#/lessons/track/javascript',
    );
  });

  it('remembers that a lesson is read, until told otherwise', async () => {
    const store = inMemoryStore();
    const route = { screen: 'lesson', lessonId: lesson.id } as const;
    const { container } = render(<PracticeSection route={route} store={store} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as read' }));
    expect(screen.getByText('You’ve read this one.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    expect(loadRead(store)).toEqual([lesson.id]);

    cleanup();
    render(<PracticeSection route={route} store={store} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as unread' }));
    expect(loadRead(store)).toEqual([]);

    await userEvent.click(screen.getByRole('link', { name: /^Next lesson: / }));
    expect(loadRead(store)).toEqual([lesson.id]);
  });

  it('shows a drawing where the lesson asks for one', async () => {
    const { container } = render(
      <PracticeSection route={{ screen: 'lesson', lessonId: 'db-deadlocks' }} />,
    );
    const drawing = await screen.findByRole('group', { name: /same two seats/ });
    await userEvent.click(within(drawing).getByRole('button', { name: 'Next' }));
    expect(within(drawing).getByRole('img')).toHaveAccessibleName(/leads to Seat 1 marked has/);
    await expectNoAxeViolations(container);
  });

  it('says so when a lesson is unknown', () => {
    render(<PracticeSection route={{ screen: 'lesson', lessonId: 'nope' }} />);
    expect(screen.getByText(/no lesson called “nope”/)).toBeInTheDocument();
  });
});
