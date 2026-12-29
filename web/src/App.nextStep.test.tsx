// @vitest-environment jsdom
import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, cleanup, configure, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lessonsIn } from './catalog/lessons.ts';
import { topics } from './catalog/topics.ts';
import { firstChoice, saveChoice } from './interview-plan/choice.ts';
import { saveSolved } from './problem-notebook/notebook.ts';

// Everything loads again in each test, which can take seconds on a busy machine.
configure({ asyncUtilTimeout: 10_000 });
vi.setConfig({ testTimeout: 30_000 });

let app: Root | undefined;

beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  // Or a test would find what an earlier one had already downloaded.
  vi.resetModules();
});

afterEach(() => {
  act(() => app?.unmount());
  app = undefined;
  cleanup();
  document.body.replaceChildren();
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

/** Shows a page the way the build wrote it. */
async function arriveAt(address: string): Promise<HTMLElement> {
  window.history.replaceState(null, '', address);
  const { App } = await import('./App.tsx');
  const { openBuiltPage } = await import('./openBuiltPage.ts');
  const builtPage = await openBuiltPage(address);
  const root = document.createElement('div');
  root.innerHTML = renderToString(
    <StrictMode>
      <App builtPage={builtPage} />
    </StrictMode>,
  );
  document.body.replaceChildren(root);
  return root;
}

/** Takes the page over and gives what React had to correct, which should be nothing. */
async function takeOverPage(root: HTMLElement, address: string): Promise<unknown[]> {
  // The browser has downloaded nothing yet of what the build used.
  vi.resetModules();
  const { takeOver } = await import('./takeOver.tsx');
  const corrections: unknown[] = [];
  await act(async () => {
    app = await takeOver(root, address, { onRecoverableError: (error) => corrections.push(error) });
  });
  return corrections;
}

describe.each([
  ['a lesson', '/lessons/db-indexes'],
  ['a topic', '/dsa/hash-map'],
  ['a solved Problem', '/problems/popular-tags'],
])('somebody with an interview plan goes on with it after %s', (_, address) => {
  const nextInPlan = { name: /^Next in your plan: / };

  beforeEach(() => {
    saveChoice(window.localStorage, firstChoice);
    saveSolved(window.localStorage, 'popular-tags');
  });

  it('that the build wrote', async () => {
    const root = await arriveAt(address);
    expect(screen.queryByRole('link', nextInPlan)).not.toBeInTheDocument();
    expect(await takeOverPage(root, address)).toEqual([]);
    expect(await screen.findByRole('link', nextInPlan)).toBeInTheDocument();
  });

  it('that the app opened', async () => {
    window.history.replaceState(null, '', address);
    const { App } = await import('./App.tsx');
    render(<App />);
    expect(await screen.findByRole('link', nextInPlan)).toBeInTheDocument();
  });
});

it.each([
  ['lesson of a Track', `/lessons/${lessonsIn('databases').at(-1)?.id}`],
  ['topic', `/dsa/${topics.at(-1)?.id}`],
])('is in the page of the last %s from the start, and stays', async (_, address) => {
  const next = { name: /^Next in Bug Hunt: / };
  const root = await arriveAt(address);
  const link = within(root).getByRole('link', next);
  expect(await takeOverPage(root, address)).toEqual([]);
  expect(screen.getByRole('link', next)).toBe(link);
});
