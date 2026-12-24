// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { problemHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { saveDraft, saveSolved } from '../problems/notebook.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import ProgressScreen from './ProgressScreen.tsx';

window.scrollTo = vi.fn();
afterEach(cleanup);

const [first, second] = problems.map(({ id, title }) => ({ id, title }));

it('tells a newcomer what will show up, and where to start', async () => {
  const { container } = render(<ProgressScreen store={inMemoryStore()} />);
  expect(screen.getByText(/^Nothing finished yet/)).toBeInTheDocument();
  expect(screen.getAllByText(/^Start with/)).toHaveLength(5);
  expect(screen.queryByText('Left half done')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('shows what is solved and what was left half done', async () => {
  const store = inMemoryStore();
  saveSolved(store, required(first, 'a problem').id);
  const started = required(second, 'another problem');
  saveDraft(store, started.id, '// half done');
  const { container } = render(<ProgressScreen store={store} />);
  expect(screen.getByText(`1 of ${problems.length} solved`)).toBeInTheDocument();
  const unfinished = screen.getByRole('region', { name: 'Left half done' });
  expect(unfinished).toHaveTextContent(started.title);
  expect(unfinished.querySelector('a')).toHaveAttribute('href', problemHref(started.id));
  await expectNoAxeViolations(container);
});
