// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import { missPhrase } from '../miss/miss.ts';
import userEvent from '@testing-library/user-event';
import { EditorView } from '@codemirror/view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { problems } from '../catalog/problems.ts';
import { problemHref, problemsHref } from '../addresses/hrefs.ts';
import type { RunResult } from '../runner/project.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { TypeChecker } from '../typecheck/startTypeChecker.ts';
import { complexityTitle, followUpTitle } from './lastQuestion.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import ProblemsScreen from './ProblemsScreen.tsx';
import { countedPlays } from '../test/countedPlays.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { wholeProblems } from '../test/problems.ts';
import { required } from '../test/required.ts';
import ProblemSection from './ProblemSection.tsx';

// These render the real editor and wait for real pauses in typing, which a busy machine stretches.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

const problem = required(
  wholeProblems.find(({ id }) => id === 'connect-once'),
  'the connect-once problem',
);

const patternName = `Pattern: ${required(problem.pattern, 'its pattern').name}.`;

/** jsdom has no Workers, so these tests run the code right here. */
const startRun: StartRun = (project) => ({ result: runInPlace(project), stop: () => undefined });

const answerWith =
  (result: RunResult): StartRun =>
  () => ({ result: Promise.resolve(result), stop: () => undefined });

const findEditor = () => screen.findByRole('textbox', { name: 'Your code' });

/** Replaces what's in the editor, once that has arrived. */
async function type(code: string) {
  replaceCode(await findEditor(), code);
}

function replaceCode(content: HTMLElement, code: string) {
  const view = required(EditorView.findFromDOM(content), 'the editor');
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }));
}

const editorText = async () => (await findEditor()).textContent;
const runTests = () => userEvent.click(screen.getByRole('button', { name: 'Run the tests' }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Problems', () => {
  it('lists every problem and marks the solved ones', async () => {
    const store = inMemoryStore();
    store.setItem('debuggery.problems.solved', JSON.stringify([problem.id]));
    const { container } = render(<ProblemsScreen store={store} />);

    expect(screen.getByRole('heading', { name: 'Problems' })).toHaveFocus();
    const group = within(screen.getByRole('region', { name: problem.difficulty }));
    const inGroup = problems.filter(({ difficulty }) => difficulty === problem.difficulty);
    expect(group.getAllByRole('listitem')).toHaveLength(inGroup.length);
    expect(group.getByText(`1 of ${inGroup.length} solved`)).toBeInTheDocument();
    const solvedLink = group.getByRole('link', { name: new RegExp(problem.title) });
    expect(within(solvedLink).getByText('Solved')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('offers the first problem, then the one left half done, then nothing', async () => {
    const store = inMemoryStore();
    const [first] = problems;
    const { unmount } = render(<ProblemsScreen store={store} />);
    expect(
      screen.getByRole('link', { name: new RegExp(`^Start with ${first?.title}`) }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Started')).not.toBeInTheDocument();
    unmount();

    saveDraft(store, problem.id, '// half done');
    const { container, unmount: leave } = render(<ProblemsScreen store={store} />);
    const carryOn = screen.getByRole('link', {
      name: new RegExp(`^Continue with ${problem.title}`),
    });
    expect(carryOn).toHaveAttribute('href', problemHref(problem.id));
    expect(screen.getAllByText('Started')).toHaveLength(1);
    await expectNoAxeViolations(container);
    leave();

    for (const { id } of problems) saveSolved(store, id);
    render(<ProblemsScreen store={store} />);
    expect(screen.queryByText('Started')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^(Start|Continue|Next)/ })).not.toBeInTheDocument();
  });

  it('says what to try after a failed run, and asks what the debuggery it is once', async () => {
    const { container } = render(
      <ProblemSection problemId={problem.id} store={inMemoryStore()} startRun={startRun} />,
    );
    for (const hasPhrase of [false, true, false]) {
      await runTests();
      expect(await screen.findByText(/That’s normal early on/)).toBeInTheDocument();
      expect(screen.queryByText(missPhrase) !== null).toBe(hasPhrase);
      await expectNoAxeViolations(container);
    }
  });

  it('takes a problem from the starter code to solved, and remembers it', async () => {
    const plays = countedPlays();
    const store = inMemoryStore();
    const { container, unmount } = render(
      <ProblemSection problemId={problem.id} store={store} startRun={startRun} />,
    );
    await expectNoAxeViolations(container);

    await runTests();
    expect(await screen.findByText(/^\d of \d tests fail\.$/)).toBeInTheDocument();
    expect(screen.getAllByText(/Not written yet/).length).toBeGreaterThan(1);
    expect(screen.queryByText(patternName)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    expect(plays).toEqual([]);
    await type(problem.solution);
    expect(plays).toEqual([{ item: problem.id, event: 'start' }]);
    await runTests();
    expect(await screen.findByText(/^All \d tests pass\.$/)).toBeInTheDocument();
    expect(plays.slice(1)).toEqual([{ item: problem.id, event: 'solve' }]);
    expect(screen.getByRole('link', { name: /^Next: .* →$/ })).toBeInTheDocument();
    expect(screen.getByText(patternName).closest('details')).toBeNull();
    await expectNoAxeViolations(container);

    unmount();
    render(<ProblemSection problemId={problem.id} store={store} startRun={startRun} />);
    expect(await editorText()).toContain('finished ??=');
    expect(screen.queryByText('One way to write it')).not.toBeInTheDocument();
    cleanup();
    render(<ProblemsScreen store={store} />);
    expect(screen.getByText('Solved')).toBeInTheDocument();
  });

  it('names the pattern only once the problem is solved', async () => {
    const store = inMemoryStore();
    const brackets = required(
      wholeProblems.find(({ id }) => id === 'unclosed-bracket'),
      'the unclosed-bracket problem',
    );
    const list = render(<ProblemsScreen store={store} />);
    const card = () => screen.getByRole('link', { name: new RegExp(`^${brackets.title}`) });
    expect(card()).not.toHaveTextContent('Stacks');
    list.unmount();

    const { container } = render(
      <ProblemSection problemId={brackets.id} store={store} startRun={startRun} />,
    );
    expect(screen.queryByText(/Stacks/)).not.toBeInTheDocument();
    await type(brackets.solution);
    await runTests();
    expect(await screen.findByRole('link', { name: 'Stacks in JavaScript' })).toBeInTheDocument();
    expect(screen.getByText(/· Stacks$/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
    cleanup();

    // Coming back later, they don't have to run it again to find the lesson.
    render(<ProblemSection problemId={brackets.id} store={store} startRun={startRun} />);
    expect(screen.getByRole('link', { name: 'Stacks in JavaScript' })).toBeInTheDocument();
    cleanup();

    render(<ProblemsScreen store={store} />);
    expect(card()).toHaveTextContent('Stacks');
  });

  it.each([
    ['mailing-batches', complexityTitle],
    ['connect-once', followUpTitle],
  ])(
    'asks the last question of %s once it is solved, and before only in the solution',
    async (id, title) => {
      const asking = required(
        wholeProblems.find((each) => each.id === id),
        id,
      );
      const question = () => screen.getByRole('heading', { name: title });
      const { container } = render(
        <ProblemSection problemId={id} store={inMemoryStore()} startRun={startRun} />,
      );
      await screen.findByRole('textbox', { name: 'Your code' });
      const solution = screen.getByText(/^Show a solution/);
      expect(screen.queryByText(title)).not.toBeInTheDocument();
      await userEvent.click(solution);
      expect((await screen.findByText(title)).closest('details')).toContainElement(solution);

      await type(asking.solution);
      await runTests();
      const solved = await screen.findByRole('region', { name: 'Solved' });
      expect(solved).toContainElement(question());
      expect(
        within(solved).getByText('What a good answer covers').closest('details'),
      ).toHaveProperty('open', false);
      expect(screen.getByText('See the tests').closest('details')).toHaveProperty('open', false);
      await expectNoAxeViolations(container);
    },
  );

  it('shows type errors without getting in the way of the tests', async () => {
    const error = { from: 0, to: 5, line: 1, message: "Type 'string' is not assignable." };
    const check = vi.fn<TypeChecker['check']>(async (code) => (code === 'wrong' ? [error] : []));
    const stop = vi.fn();
    const startTypeChecker = vi.fn(() => ({ check, stop }));
    const { container, unmount } = render(
      <ProblemSection
        problemId={problem.id}
        store={inMemoryStore()}
        startRun={startRun}
        startTypeChecker={startTypeChecker}
      />,
    );
    const types = within(screen.getByRole('region', { name: 'Type errors' }));
    await type('fine');
    expect(await types.findByText('No type errors.')).toBeInTheDocument();

    await type('wron');
    await type('wrong');
    expect(await types.findByText(/^TypeScript found 1 error\./)).toBeInTheDocument();
    expect(types.getByRole('listitem')).toHaveTextContent(`Line 1 ${error.message}`);
    // The editor underlines it in an effect, which can come just after the list appears.
    await waitFor(() =>
      expect(container.querySelector('.cm-lintRange-error')).toHaveTextContent('wrong'),
    );
    expect(check).not.toHaveBeenCalledWith('wron');
    await expectNoAxeViolations(container);

    await runTests();
    expect(await screen.findByText('Your code didn’t run.')).toBeInTheDocument();
    expect(startTypeChecker).toHaveBeenCalledOnce();
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it('leaves the type checker alone until the first edit', async () => {
    const startTypeChecker = vi.fn(() => ({
      check: () => new Promise<never>(() => undefined),
      stop: () => undefined,
    }));
    render(
      <ProblemSection
        problemId={problem.id}
        store={inMemoryStore()}
        startTypeChecker={startTypeChecker}
      />,
    );
    const editor = await findEditor();
    vi.useFakeTimers();
    try {
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      expect(startTypeChecker).not.toHaveBeenCalled();
      expect(screen.getByText('Type errors show here once you start typing.')).toBeInTheDocument();

      replaceCode(editor, 'edited');
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      expect(startTypeChecker).toHaveBeenCalledOnce();
      expect(screen.getByText('Loading the type checker…')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("says so when the type checker doesn't load, and still runs the tests", async () => {
    const { container } = render(
      <ProblemSection
        problemId={problem.id}
        store={inMemoryStore()}
        startRun={startRun}
        startTypeChecker={() => ({
          check: () => Promise.reject(new Error('Offline')),
          stop: () => undefined,
        })}
      />,
    );
    await type(`${problem.starter}\n`);
    expect(await screen.findByText(/^The type checker didn’t load\./)).toBeInTheDocument();
    await runTests();
    expect(await screen.findByText(/^\d of \d tests fail\.$/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('has its solution on the page only while that’s open', async () => {
    const { container } = render(<ProblemSection problemId={problem.id} store={inMemoryStore()} />);
    const mistakes = () => screen.queryByRole('heading', { name: /^Mistakes/, hidden: true });
    expect(container).not.toHaveTextContent('finished ??=');
    expect(container).not.toHaveTextContent(patternName);
    expect(mistakes()).not.toBeInTheDocument();

    await userEvent.click(screen.getByText(/^Show a solution/));
    expect(await screen.findByRole('group', { name: 'Reference solution' })).toHaveTextContent(
      'finished ??=',
    );
    expect(screen.getByText(patternName)).toBeInTheDocument();
    expect(mistakes()).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByText(/^Show a solution/));
    await waitFor(() => expect(mistakes()).not.toBeInTheDocument());
  });

  it('puts the starter code back on request', async () => {
    render(<ProblemSection problemId={problem.id} store={inMemoryStore()} startRun={startRun} />);
    const startOver = screen.getByRole('button', { name: 'Start over' });
    expect(startOver).toBeDisabled();
    await type('// all wrong');
    await userEvent.click(startOver);
    expect(await editorText()).toContain('Not written yet');
  });

  it('shows hints one at a time', async () => {
    render(<ProblemSection problemId={problem.id} store={inMemoryStore()} />);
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
      <ProblemSection
        problemId={problem.id}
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
      <ProblemSection
        problemId={problem.id}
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

  it('leads to the problems before and after it, solved or not, and to any other', async () => {
    const store = inMemoryStore();
    const problemAt = (index: number) => required(problems[index], `problem ${index}`);
    const [previous, current, next] = [problemAt(0), problemAt(1), problemAt(2)];
    saveSolved(store, previous.id);
    render(<ProblemSection problemId={current.id} store={store} />);

    const link = (name: string) => screen.getByRole('link', { name });
    expect(link('← All problems')).toHaveAttribute('href', problemsHref);
    expect(link(`Previous: ${previous.title}`)).toHaveAttribute('href', problemHref(previous.id));
    expect(link(`Next: ${next.title}`)).toHaveAttribute('href', problemHref(next.id));

    await userEvent.click(screen.getByRole('button', { name: /^2 of \d+, show the list$/ }));
    const list = await screen.findByRole('dialog', { name: 'All problems' });
    expect(within(list).getAllByRole('link')).toHaveLength(problems.length);
    expect(within(list).getAllByText('Solved')).toHaveLength(1);
  });

  it('says so when a problem is unknown', () => {
    render(<ProblemSection problemId="nope" />);
    expect(screen.getByText(/no problem called “nope”/)).toBeInTheDocument();
  });
});
