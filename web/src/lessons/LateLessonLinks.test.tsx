// @vitest-environment jsdom
import { cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  cleanup();
  vi.doUnmock('./LessonLinks.tsx');
});

const heading = { name: 'The lesson behind it' };

it('adds the links when they arrive', async () => {
  const { LateLessonLinks } = await import('./LateLessonLinks.tsx');
  const { container } = render(<LateLessonLinks lessonIds={['this']} />);
  expect(container).toBeEmptyDOMElement();
  expect(await screen.findByRole('heading', heading, { timeout: 4_000 })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('shows them at once when they were fetched ahead', async () => {
  const { LateLessonLinks, useLessonLinksAhead } = await import('./LateLessonLinks.tsx');
  renderHook(() => useLessonLinksAhead());
  // The same download, and then the turn in which the hook hears of it.
  await import('./LessonLinks.tsx');
  await new Promise((resolve) => setTimeout(resolve));
  render(<LateLessonLinks lessonIds={['this']} />);
  expect(screen.getByRole('heading', heading)).toBeInTheDocument();
});

it('leaves them out when they can’t be downloaded', async () => {
  const download = vi.fn(() => {
    throw new Error('offline');
  });
  vi.doMock('./LessonLinks.tsx', download);
  const { LateLessonLinks } = await import('./LateLessonLinks.tsx');
  const { container } = render(<LateLessonLinks lessonIds={['this']} />);
  await waitFor(() => expect(download).toHaveBeenCalled());
  expect(container).toBeEmptyDOMElement();
});
