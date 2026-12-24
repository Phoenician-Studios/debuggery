// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { CodeFile } from './CodeFile.tsx';

it('shows every line, and lets the player pick only those that can be the cause', async () => {
  const lines = ['// Adds the tip', 'function withTip(bill) {', '  return bill * 1.1;', '', '}'];
  const { container } = render(
    <CodeFile
      file={{ path: 'src/tip.js', lines }}
      probes={[]}
      round={{ stage: 'find-the-line', openedProbeIds: [], wrongLines: [] }}
      isScored
      fault={{ file: 'src/tip.js', line: 3 }}
      selection={{ selected: null, toggle: vi.fn(), cancel: vi.fn(), reset: vi.fn() }}
    />,
  );
  expect(screen.getAllByRole('listitem')).toHaveLength(5);
  expect(screen.getByText('// Adds the tip')).toBeInTheDocument();
  expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
    'Line 2: function withTip(bill) {',
    'Line 3: return bill * 1.1;',
  ]);
  await expectNoAxeViolations(container);
});
