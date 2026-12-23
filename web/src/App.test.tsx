// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { App } from './App.tsx';
import { expectNoAxeViolations } from './test/axe.ts';
import { goTo } from './test/goTo.ts';

// Loading the editor for the first time can outlast the wait for a heading on a busy machine.
beforeAll(async () => {
  await import('./practice/PracticeSection.tsx');
});

afterEach(() => {
  cleanup();
  goTo('');
});

describe('App', () => {
  it('moves between Bug Hunt, Problems and Lessons', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('link', { name: 'Bug Hunt' })).toHaveAttribute('aria-current');

    goTo('#/problems');
    expect(await screen.findByRole('heading', { name: 'Problems' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Problems' })).toHaveAttribute('aria-current');
    await expectNoAxeViolations(container);

    goTo('#/lessons');
    expect(await screen.findByRole('heading', { name: 'Lessons' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bug Hunt' })).not.toHaveAttribute('aria-current');
  });
});
