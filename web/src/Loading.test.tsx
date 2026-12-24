// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Loading, type LoadingShape } from './Loading.tsx';
import { expectNoAxeViolations } from './test/axe.ts';

afterEach(cleanup);

it.each<LoadingShape>(['list', 'article', 'workspace', 'map'])(
  'says that a %s is loading, and hides the shapes from screen readers',
  async (shape) => {
    const { container } = render(<Loading shape={shape} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(
      container.querySelectorAll('.loading > :not([aria-hidden], [role=status])'),
    ).toHaveLength(0);
    await expectNoAxeViolations(container);
  },
);
