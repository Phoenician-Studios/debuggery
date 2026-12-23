// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { expectNoAxeViolations } from '../test/axe.ts';
import { ProblemPage } from './ProblemPage.tsx';

afterEach(cleanup);

const renderPage = (problemId: string) =>
  render(
    <LoadBoundary>
      <ProblemPage problemId={problemId} store={inMemoryStore()} />
    </LoadBoundary>,
  );

it('waits for the Problem, then opens it', async () => {
  const { container } = renderPage('connect-once');
  expect(screen.getByText('Loading…')).toBeInTheDocument();
  await expectNoAxeViolations(container);
  expect(await screen.findByRole('textbox', { name: 'Your code' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('offers a reload when the Problem does not arrive', async () => {
  vi.spyOn(console, 'error').mockReturnValue();
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const { container } = renderPage('never-uploaded');
  expect(await screen.findByRole('button', { name: 'Reload' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
