// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { levels } from '../catalog/levels.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { LoadingLevel } from './LoadingLevel.tsx';

afterEach(cleanup);

it('shows the title of a Level while its code is on the way', async () => {
  const [level] = levels;
  if (!level) throw new Error('There are no Levels');
  const { container } = render(
    <main>
      <LoadingLevel level={level} />
    </main>,
  );
  expect(screen.getByRole('heading', { level: 1, name: level.title })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  expect(container.querySelectorAll('.skeleton:not([aria-hidden=true])')).toHaveLength(0);
  await expectNoAxeViolations(container);
});
