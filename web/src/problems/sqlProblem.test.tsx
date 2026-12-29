// @vitest-environment jsdom
import { EditorView } from '@codemirror/view';
import { act, cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { saveLanguage } from '../languages/savedLanguage.ts';
import type { RunResult } from '../runner/project.ts';
import { runQueryInPlace } from '../runner/sql/runQueryInPlace.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { wholeProblems } from '../test/problems.ts';
import { required } from '../test/required.ts';
import ProblemSection from './ProblemSection.tsx';
import ProblemsScreen from './ProblemsScreen.tsx';

// These render the real editor and start PostgreSQL, which a busy machine stretches.
configure({ asyncUtilTimeout: 10_000 });
vi.setConfig({ testTimeout: 30_000 });
afterEach(cleanup);

const problem = required(
  wholeProblems.find(({ id }) => id === 'rides-in-june'),
  'the problem in SQL',
);

/** jsdom has no Workers, so these tests run the query right here. */
const startRun: StartRun = (project) => ({
  result: runQueryInPlace(project),
  stop: () => undefined,
});

const answerWith =
  (result: RunResult): StartRun =>
  () => ({ result: Promise.resolve(result), stop: () => undefined });

function open(run: StartRun = startRun) {
  const store = inMemoryStore();
  const startTypeChecker = vi.fn();
  const { container } = render(
    <ProblemSection
      problemId={problem.id}
      store={store}
      startRun={run}
      startTypeChecker={startTypeChecker}
    />,
  );
  return { store, container, startTypeChecker };
}

async function type(query: string) {
  const content = await screen.findByRole('textbox', { name: 'Your code' });
  const view = required(EditorView.findFromDOM(content), 'the editor');
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: query } }));
}

const runTests = () => userEvent.click(screen.getByRole('button', { name: 'Run the tests' }));

describe('a Problem in SQL', () => {
  it('says that it’s PostgreSQL, and how much the first run downloads', async () => {
    const { container } = open();
    expect(screen.getByText('Write one query for PostgreSQL, then run the tests.')).toBeVisible();
    expect(container).toHaveTextContent(/The first run downloads PostgreSQL.* \d+(\.\d)? MB/);
    expect(container).not.toHaveTextContent('TypeScript');
    await expectNoAxeViolations(container);
  });

  it('goes from the starter to solved', async () => {
    const { container } = open();
    await runTests();
    expect(await screen.findByText(/^\d of \d tests fail\.$/)).toBeInTheDocument();
    await type(problem.solution);
    await runTests();
    expect(await screen.findByText(/^All \d tests pass\.$/)).toBeInTheDocument();
    expect(screen.getByText('Pattern: Outer join.')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows the rows that a query should have returned beside the ones it did', async () => {
    open();
    await type(problem.solution.replace('count(ride.id)', 'count(*)'));
    await runTests();
    const failed = within(required((await screen.findAllByText('Fail'))[0]?.closest('li'), 'it'));
    const expected = within(failed.getByRole('table', { name: 'Expected' }));
    expect(expected.getByRole('row', { name: 'Old Mill 0 (not in your result)' })).toBeVisible();
    const received = within(failed.getByRole('table', { name: 'Your query returned' }));
    expect(received.getByRole('row', { name: 'Old Mill 1 (wrong)' })).toBeVisible();
  });

  it('shows what PostgreSQL said about a mistake, with its line', async () => {
    const { container } = open();
    await type('select name\nfrom stations');
    await runTests();
    expect(await screen.findByText('Line 2: relation "stations" does not exist')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('says what to look for in a query that never ends', async () => {
    open(answerWith({ logs: [], tests: [], outcome: { kind: 'timed-out', seconds: 5 } }));
    await runTests();
    const why = await screen.findByText(/^Stopped after 5 seconds\./);
    expect(why).toHaveTextContent('a join without a condition');
    expect(why).not.toHaveTextContent('promise');
  });

  it('says that PostgreSQL is starting while the player waits for it', async () => {
    open(() => ({
      result: new Promise(() => undefined),
      stop: () => undefined,
      waitsFor: 'PostgreSQL to start',
    }));
    await runTests();
    expect(screen.getByText('Waiting for PostgreSQL to start…')).toBeVisible();
  });

  it('never loads the type checker', async () => {
    const { startTypeChecker } = open();
    await type('select 1');
    await runTests();
    await screen.findByText(/tests fail/);
    expect(startTypeChecker).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: 'Type errors' })).not.toBeInTheDocument();
  });

  it('leads to the lessons about joins and grouping', () => {
    open();
    const reading = within(screen.getByText(/^New to this\? Read/));
    expect(reading.getAllByRole('link').map(({ textContent }) => textContent)).toEqual([
      'Joins',
      'GROUP BY and aggregates',
    ]);
  });

  it('has one solution, whatever language the reader chose', async () => {
    const store = inMemoryStore();
    saveLanguage(store, 'java');
    const { container } = render(<ProblemSection problemId={problem.id} store={store} />);
    await userEvent.click(screen.getByText('Show a solution'));
    const solution = await screen.findByRole('group', { name: 'Reference solution' });
    expect(solution).toHaveTextContent('left join ride');
    expect(container).not.toHaveTextContent('only has a solution');
    await expectNoAxeViolations(container);
  });

  it('is marked in the list, and the others aren’t', () => {
    render(<ProblemsScreen store={inMemoryStore()} />);
    const cards = screen.getAllByText(/^SQL · /).map((meta) => meta.closest('a'));
    expect(cards).toEqual([screen.getByRole('link', { name: new RegExp(`^${problem.title}`) })]);
  });
});
