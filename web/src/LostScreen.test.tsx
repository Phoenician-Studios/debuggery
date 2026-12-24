// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { LostScreen } from './LostScreen.tsx';
import { expectNoAxeViolations } from './test/axe.ts';

afterEach(cleanup);

it('keeps a wrong address out of search engines, and no other page', async () => {
  const { container, unmount } = render(<LostScreen />);
  const robots = () => document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  expect(robots()?.content).toBe('noindex');
  await expectNoAxeViolations(container);
  unmount();
  expect(robots()).toBeNull();
});
