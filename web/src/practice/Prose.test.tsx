// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { Prose } from './Prose.tsx';

afterEach(cleanup);

it('colors TypeScript and shows its angle brackets as they are', async () => {
  const code = "const seen = new Set<string>(); // a & b\nseen.add('<b>');";
  const { container } = render(<Prose markdown={`\`\`\`ts\n${code}\n\`\`\``} />);
  expect(container.querySelector('pre')?.textContent).toBe(code);
  expect(container.querySelector('.syntax-comment')).toHaveTextContent('// a & b');
  await expectNoAxeViolations(container);
});

it('leaves a block without a language plain', () => {
  const { container } = render(<Prose markdown={'```\nnew order\n```'} />);
  expect(container.querySelector('pre')).toHaveTextContent('new order');
  expect(container.querySelector('pre span')).not.toBeInTheDocument();
});
