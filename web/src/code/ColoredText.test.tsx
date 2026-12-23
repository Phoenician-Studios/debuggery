// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { ColoredText } from './ColoredText.tsx';

afterEach(cleanup);

/** The line with a | wherever it may wrap besides its spaces. */
function wrapPoints(text: string) {
  const { container } = render(<ColoredText line={[[text, '']]} />);
  return container.innerHTML.replaceAll('<wbr>', '|');
}

it.each([
  ['orders.findById(customerId)', 'orders.|findById(|customerId)'],
  ['totals[order.id]?.cents', 'totals[|order.|id]?.|cents'],
  ['[...items, 5.99, now(), []]', '[|...items, 5.99, now(), []]'],
])('lets %s wrap after its dots and brackets', (text, expected) => {
  expect(wrapPoints(text)).toBe(expected);
});

it('keeps the text and colors as they were', async () => {
  const { container } = render(
    <code>
      <ColoredText
        line={[
          ['const', 'syntax-keyword'],
          [' total = cart.', ''],
          ['sum', 'syntax-function'],
          ['()', ''],
        ]}
      />
    </code>,
  );
  expect(container).toHaveTextContent('const total = cart.sum()');
  expect(container.querySelector('.syntax-function')).toHaveTextContent('sum');
  expect(container.querySelector('.syntax-function')?.previousSibling?.nodeName).toBe('WBR');
  await expectNoAxeViolations(container);
});
