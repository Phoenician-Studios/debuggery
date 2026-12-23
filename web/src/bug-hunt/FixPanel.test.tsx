// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { FixPanel } from './FixPanel.tsx';

vi.mock('./WrittenFixEditor.tsx', () => ({
  default: () => {
    throw new Error('Failed to fetch dynamically imported module');
  },
}));

const level = required(
  recordings.find(({ id }) => id === 'lru-cache-read'),
  'the lru-cache-read Level',
);
const project = required(level.project, 'its project');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('still lets the player pick a fix when the editor fails to load', async () => {
  // React reports the error it caught. That's expected here.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const onChoose = vi.fn();
  const { container } = render(
    <FixPanel
      foundLine={null}
      fixes={level.fixes}
      rejectedFixIds={[]}
      onChoose={onChoose}
      writing={{
        startOn: 'write',
        onTabChange: vi.fn(),
        project,
        file: level.fault.file,
        faultLine: level.fault.line,
        onTested: vi.fn(),
      }}
    />,
  );

  expect(await screen.findByRole('alert')).toHaveTextContent(/The editor didn’t load/);
  // Reloading would lose the round, so there's no way to.
  expect(screen.queryByRole('button', { name: 'Reload' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);

  await userEvent.click(screen.getByRole('tab', { name: 'Pick a fix' }));
  const fix = required(level.fixes[0], 'a Fix option');
  await userEvent.click(required(screen.getByText(fix.summary).closest('button'), 'its button'));
  expect(onChoose).toHaveBeenCalledWith(fix.id);
});
