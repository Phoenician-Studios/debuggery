// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { inMemoryStore } from '../storage/store.ts';
import { LevelScreen } from './LevelScreen.tsx';

vi.mock('./WrittenFixEditor.tsx', () => ({
  default: () => {
    throw new Error('Failed to fetch dynamically imported module');
  },
}));

const level = required(
  recordings.find(({ id }) => id === 'lru-cache-read'),
  'the lru-cache-read Level',
);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('still lets the player pick a fix when the editor fails to load', async () => {
  // React reports the error it caught. That's expected here.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { container } = render(
    <LevelScreen
      startsScored
      offersScore
      onScoredChange={() => undefined}
      level={level}
      next={null}
      store={inMemoryStore()}
      onAction={() => undefined}
      onSolved={vi.fn()}
    />,
  );
  await guessLine(
    userEvent,
    screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}: `) }),
  );

  expect(await screen.findByRole('alert')).toHaveTextContent(/The editor didn’t load/);
  // Reloading would lose the round, so there's no way to.
  expect(screen.queryByRole('button', { name: 'Reload' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);

  await userEvent.click(screen.getByRole('tab', { name: 'Pick a fix' }));
  const fix = required(
    level.fixes.find(({ correct }) => correct),
    'the fix that works',
  );
  await userEvent.click(required(screen.getByText(fix.summary).closest('button'), 'its button'));
  expect(screen.getByRole('heading', { name: 'Solved, 100/100' })).toBeInTheDocument();
});
