// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { lazy } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.ts';
import { LateWalkthrough } from './LateWalkthrough.tsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('shows the walkthrough once it has been downloaded', async () => {
  const Walkthrough = lazy(() => Promise.resolve({ default: () => <h2>How to think</h2> }));
  render(<LateWalkthrough Walkthrough={Walkthrough} />);
  expect(await screen.findByRole('heading', { name: 'How to think' })).toBeInTheDocument();
});

it('says so when the download fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const Walkthrough = lazy(() => Promise.reject(new Error('gone')));
  const { container } = render(<LateWalkthrough Walkthrough={Walkthrough} />);
  expect(await screen.findByText(/^How to think it through didn’t load/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
