// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { BugAndFix } from './BugAndFix.tsx';

vi.mock('./ColoredSnippet.tsx', () => {
  throw new Error('Failed to fetch dynamically imported module');
});

const level = required(
  recordings.find(({ id }) => id === 'lru-cache-read'),
  'the lru-cache-read Level',
);
const original = required(level.project?.files[level.fault.file], 'the faulty file');
const writtenFix = original.replace('return this.entries.get(key);', 'return this.refreshed(key);');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('shows the player’s fix without colors when the colors fail to download', async () => {
  // React reports the error it caught. That's expected here.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  // The Level page's own boundary, which would replace the whole solved screen.
  const { container } = render(
    <LoadBoundary>
      <BugAndFix level={level} writtenFix={writtenFix} />
    </LoadBoundary>,
  );

  expect(await screen.findByText('return this.refreshed(key);')).toBeInTheDocument();
  expect(screen.getByText(/^Your fix, from line 15/)).toBeInTheDocument();
  expect(screen.getByText('Our fix')).toBeInTheDocument();
  // The failed download only surfaces after React retries it, so give it time to.
  await new Promise((settle) => setTimeout(settle, 500));
  expect(screen.queryByRole('button', { name: 'Reload' })).not.toBeInTheDocument();
  expect(screen.getByText('return this.refreshed(key);')).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
