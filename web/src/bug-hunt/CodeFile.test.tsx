// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { CodeFile } from './CodeFile.tsx';

afterEach(cleanup);

const lines = ['// Adds the tip', 'function withTip(bill) {', '  return bill * 1.1;', '', '}'];
const inTip = (line: number) => ({ file: 'src/tip.js', line });

function show(round: ComponentProps<typeof CodeFile>['round']) {
  return render(
    <CodeFile
      file={{ path: 'src/tip.js', lines }}
      round={round}
      fault={inTip(3)}
      selection={{ selected: null, toggle: vi.fn(), cancel: vi.fn(), reset: vi.fn() }}
    />,
  );
}

it('shows every line, and lets the player pick only those that can be the cause', async () => {
  const { container } = show({ stage: 'find-the-line', wrongLines: [] });
  expect(screen.getAllByRole('listitem')).toHaveLength(5);
  expect(screen.getByText('// Adds the tip')).toBeInTheDocument();
  expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
    'Line 2: function withTip(bill) {',
    'Line 3: return bill * 1.1;',
  ]);
  await expectNoAxeViolations(container);
});

it('says which lines are ruled out, and never gives the bug away while the player looks', async () => {
  const { container } = show({
    stage: 'find-the-line',

    wrongLines: [inTip(2)],
  });
  expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Ruled out: 2 function withTip');
  expect(screen.queryByText(/The line you found/)).not.toBeInTheDocument();
  expect(container.querySelector('.code-line--found')).toBeNull();
  await expectNoAxeViolations(container);
});

it('marks the line the player found as a right answer, in words too', async () => {
  const { container } = show({
    stage: 'pick-the-fix',

    wrongLines: [inTip(2)],
  });
  const found = container.querySelectorAll('.code-line--found');
  expect(found).toHaveLength(1);
  expect(found[0]).toHaveTextContent('The line you found: 3 return bill * 1.1;');
  await expectNoAxeViolations(container);
});

it('puts what belongs to a line just above it, and marks the line that’s pointed at', async () => {
  const { container } = render(
    <CodeFile
      file={{ path: 'src/tip.js', lines }}
      round={{ stage: 'find-the-line', wrongLines: [] }}
      fault={inTip(3)}
      selection={{ selected: null, toggle: vi.fn(), cancel: vi.fn(), reset: vi.fn() }}
      pointedLine={inTip(3)}
      aboveLine={({ line }) => line === 3 && <p>bill is 20</p>}
    />,
  );
  const [, second, third] = screen.getAllByRole('listitem');
  expect(second).not.toHaveTextContent('bill is 20');
  expect(third).toHaveTextContent(/^bill is 20 ?3 return bill/);
  expect(container.querySelectorAll('.code-line--pointed')).toHaveLength(1);
  expect(third?.querySelector('.code-line--pointed')).not.toBeNull();
  await expectNoAxeViolations(container);
});
