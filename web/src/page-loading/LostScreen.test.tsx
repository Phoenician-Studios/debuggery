// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { LostScreen } from './LostScreen.tsx';

afterEach(cleanup);

it('says what was looked for, and leads somewhere close and home', async () => {
  const { container } = render(
    <LostScreen
      message="There’s no lesson called “closure”."
      nearby={{ name: 'Learn', href: '/#/learn' }}
    />,
  );
  expect(screen.getByText(/^There’s no lesson called “closure”\./)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/#/learn');
  expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/#/');
  await expectNoAxeViolations(container);
});
