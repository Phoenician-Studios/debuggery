// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { Output } from './Output.tsx';

afterEach(cleanup);

const plan = ' QUERY PLAN\n-----------\n Seq Scan on reader\n   Filter: (id = 7)\n\n(2 rows)';

it('keeps exactly what was printed', async () => {
  const { container } = render(<Output text={plan} />);
  expect(container.textContent).toBe(plan);
  await expectNoAxeViolations(container);
});

it('wraps each line further in than it started', () => {
  const { container } = render(<Output text={plan} />);
  const hangs = [...container.querySelectorAll<HTMLElement>('.output__line')].map((line) =>
    line.style.getPropertyValue('--hang'),
  );
  expect(hangs).toEqual(['3ch', '2ch', '3ch', '5ch', '2ch', '2ch']);
});

it('tells the line under column names from a line of text', () => {
  const { container } = render(<Output text={'---+----\n--no-cache\n-1\n'} />);
  const rulers = [...container.querySelectorAll('.output__line--ruler')];
  expect(rulers.map((line) => line.textContent)).toEqual(['---+----\n']);
});

it('shows nothing for code that prints nothing', () => {
  const { container } = render(<Output text="" />);
  expect(container.textContent).toBe('');
});
