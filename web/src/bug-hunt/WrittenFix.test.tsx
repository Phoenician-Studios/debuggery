// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EditorView } from '@codemirror/view';
import { act, cleanup, configure, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Recording } from '../levels/recording.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import type { RunResult } from '../runner/project.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { inMemoryStore } from '../storage/store.ts';
import { LevelScreen } from './LevelScreen.tsx';

// These render the real editor and run the Level's real tests, which a busy machine stretches.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

const findLevel = (id: string) =>
  required(
    recordings.find((each) => each.id === id),
    id,
  );
// Hard, and its evict-newest Fix option passes the Visible test but not the Hidden ones.
const level = findLevel('lru-cache-read');
const fixOption = (fixId: string) =>
  readFileSync(join('levels', level.id, 'fixes', fixId, level.fault.file), 'utf8');

/** jsdom has no Workers, so these tests run the code right here. */
const startRun: StartRun = (project) => ({ result: runInPlace(project), stop: () => undefined });

afterEach(cleanup);

async function findTheBug(onLevel: Recording = level) {
  const onSolved = vi.fn();
  const { container } = render(
    <LevelScreen
      startsScored
      offersScore
      onScoredChange={() => undefined}
      level={onLevel}
      next={null}
      store={inMemoryStore()}
      onAction={() => undefined}
      onSolved={onSolved}
      startRun={startRun}
    />,
  );
  await guessLine(
    userEvent,
    screen.getByRole('button', { name: new RegExp(`^Line ${onLevel.fault.line}: `) }),
  );
  return { container, onSolved };
}

const editor = () => screen.findByRole('textbox', { name: `Your fix for ${level.fault.file}` });
const editorText = async () => (await editor()).textContent;

async function type(code: string) {
  const view = required(EditorView.findFromDOM(await editor()), 'the editor');
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }));
}

async function runTests() {
  await userEvent.click(screen.getByRole('button', { name: 'Run the tests' }));
  await waitFor(() => expect(screen.queryByText('Running…')).not.toBeInTheDocument());
}

const score = () => screen.getByText(/Score if you solve it now/).textContent;

describe('Writing your own fix', () => {
  it('opens on the editor for a hard Level, with the faulty file in it', async () => {
    const { container } = await findTheBug();
    expect(screen.getByRole('heading', { name: 'How would you fix it?' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Write the fix' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('That’s the line. Now fix it.')).toHaveClass('right-answer');
    expect(await editorText()).toContain('class LruCache');
    expect(container.querySelector('.cm-marked-line')).toHaveTextContent(
      'return this.entries.get(key);',
    );
    await expectNoAxeViolations(container);
  });

  it('costs nothing while the Visible tests fail', async () => {
    const { container } = await findTheBug();
    await editor();
    await runTests();
    expect(screen.getByText(/^Visible tests: \d+ of \d+ tests? fails?\./)).toBeInTheDocument();
    expect(score()).toContain('100');
    expect(screen.getByRole('button', { name: 'Run the tests' })).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('charges a fix that misses a Hidden test once, and lists the Hidden tests by name', async () => {
    const { container } = await findTheBug();
    await type(fixOption('evict-newest'));
    await runTests();
    expect(screen.getByText(/^The visible tests pass\. Hidden tests:/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hidden tests' })).toBeInTheDocument();
    expect(screen.getByText(/still fails the hidden tests/)).toBeInTheDocument();
    expect(score()).toContain('80');

    await runTests();
    expect(score()).toContain('80');
    await expectNoAxeViolations(container);
  });

  it('solves the Level with a fix that passes every test, and shows it next to ours', async () => {
    const { container, onSolved } = await findTheBug();
    await type(fixOption('move-on-read'));
    await runTests();
    expect(await screen.findByRole('heading', { name: 'Solved, 100/100' })).toBeInTheDocument();
    expect(onSolved).toHaveBeenCalledWith(level.id, 100);
    expect(screen.getByText(/^Your fix, from line \d+/)).toBeInTheDocument();
    expect(screen.getByText('Our fix')).toBeInTheDocument();
    const yours = required(
      screen.getByText(/^Your fix, from line/).closest('div'),
      'the player’s fix',
    );
    await waitFor(() => expect(yours.querySelector('[class^="syntax-"]')).not.toBeNull());
    await expectNoAxeViolations(container);
  });

  it('lets the score bar scroll away while the player writes, so it never covers their code', async () => {
    const { container } = await findTheBug();
    const bar = () => required(container.querySelector('.status-bar'), 'the score bar');
    expect(bar()).not.toHaveClass('status-bar--pinned');
    await userEvent.click(screen.getByRole('tab', { name: 'Pick a fix' }));
    expect(bar()).toHaveClass('status-bar--pinned');
  });

  it('keeps the code while the player looks at the Fix options', async () => {
    await findTheBug();
    await type('// my attempt');
    await userEvent.click(screen.getByRole('tab', { name: 'Pick a fix' }));
    expect(screen.getByRole('tabpanel', { name: 'Pick a fix' })).toBeVisible();
    await userEvent.click(screen.getByRole('tab', { name: 'Write the fix' }));
    expect(await editorText()).toBe('// my attempt');
  });

  it('lets the player take back starting over', async () => {
    await findTheBug();
    await type('// my attempt');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(await editorText()).toContain('class LruCache');
    await userEvent.click(screen.getByRole('button', { name: 'Undo start over' }));
    expect(await editorText()).toBe('// my attempt');
    expect(screen.getByRole('button', { name: 'Start over' })).toBeEnabled();
  });

  it('stops a run when the player starts over, so the code they threw away can’t solve it', async () => {
    const stop = vi.fn();
    // Every run passes, but only once the test says so, and even after it was stopped.
    const pending: ((result: RunResult) => void)[] = [];
    const passing: RunResult = {
      tests: [{ name: 'passes', passed: true }],
      logs: [],
      outcome: { kind: 'finished' },
    };
    const finish = async () => {
      while (pending.length > 0) {
        act(() => pending.shift()?.(passing));
        await new Promise((settle) => setTimeout(settle, 0));
      }
    };
    const slowRun: StartRun = () => ({
      result: new Promise((resolve) => pending.push(resolve)),
      stop,
    });
    const onSolved = vi.fn();
    render(
      <LevelScreen
        startsScored
        offersScore
        onScoredChange={() => undefined}
        level={level}
        next={null}
        store={inMemoryStore()}
        onAction={() => undefined}
        onSolved={onSolved}
        startRun={slowRun}
      />,
    );
    await guessLine(
      userEvent,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}: `) }),
    );
    await type(fixOption('move-on-read'));
    await userEvent.click(screen.getByRole('button', { name: 'Run the tests' }));
    expect(screen.getByText('Running…')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(stop).toHaveBeenCalled();
    expect(screen.queryByText('Running…')).not.toBeInTheDocument();
    await finish();
    expect(onSolved).not.toHaveBeenCalled();
    expect(await editorText()).toContain('return this.entries.get(key);');
  });

  it('moves between the tabs with the arrow keys, Home and End', async () => {
    await findTheBug();
    const write = screen.getByRole('tab', { name: 'Write the fix' });
    const pick = screen.getByRole('tab', { name: 'Pick a fix' });
    await userEvent.tab();
    expect(write).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(pick).toHaveFocus();
    expect(pick).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(write).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(pick).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(write).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(pick).toHaveFocus();
  });

  it('opens on the Fix options for an easy Level', async () => {
    const { container } = await findTheBug(findLevel('pagination-gap'));
    expect(screen.getByRole('tab', { name: 'Pick a fix' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('offers only the Fix options where the tests can’t run in the browser', async () => {
    const { container } = await findTheBug(findLevel('transactional-self-call'));
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /./ }).length).toBeGreaterThan(1);
    await expectNoAxeViolations(container);
  });
});
