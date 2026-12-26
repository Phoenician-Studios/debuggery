// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Loading, type LoadingShape } from './Loading.tsx';
import { expectNoAxeViolations } from './test/axe.ts';

beforeEach(() => {
  vi.mocked(window.scrollTo).mockClear();
});

afterEach(cleanup);

const shapes: LoadingShape[] = [
  'article',
  'rows',
  'cards',
  'columns',
  'panels',
  'overview',
  'workspace',
  'map',
];

describe('Loading', () => {
  it.each(shapes)('says that a page of %s is loading, and nothing else', async (shape) => {
    const { container } = render(<Loading shape={shape} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(container).toHaveTextContent(/^Loading…$/);
    expect(container.querySelectorAll('.skeleton:not([aria-hidden=true])')).toHaveLength(0);
    await expectNoAxeViolations(container);
  });

  it.each(shapes)('shows what’s known about a page of %s', async (shape) => {
    const { container } = render(
      <main>
        <Loading shape={shape} title="Problems" back={{ name: 'Learn', href: '/#/learn' }} />
      </main>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Problems' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Learn' })).toHaveAttribute('href', '/#/learn');
    expect(container.querySelector('.loading__title')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('starts at the top, because the last page may have been scrolled down', () => {
    render(<Loading shape="rows" />);
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
  });

  it('leaves the reader where they are when it takes over from another', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1_000);
    const { rerender } = render(<Loading key="code" shape="rows" />);
    now.mockReturnValue(1_600);
    rerender(<Loading key="content" shape="rows" />);
    now.mockRestore();
    expect(window.scrollTo).toHaveBeenCalledOnce();
  });
});
