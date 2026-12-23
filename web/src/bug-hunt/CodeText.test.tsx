// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CodeText } from './CodeText.tsx';

afterEach(cleanup);

it.each([
  ['const total = 0;', '2ch'],
  ['    return total;', '6ch'],
])('keeps the spaces in %j and wraps two characters further in', (text, hang) => {
  const { container } = render(<CodeText text={text} />);
  const line = container.querySelector<HTMLElement>('.code-text');
  expect(line?.textContent).toBe(text);
  expect(line?.style.getPropertyValue('--hang')).toBe(hang);
});

it('gives an empty line its height', () => {
  const { container } = render(<CodeText text="" />);
  expect(container.textContent).toBe(' ');
});
