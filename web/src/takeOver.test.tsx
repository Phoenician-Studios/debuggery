// @vitest-environment jsdom
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { act, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from './App.tsx';
import { bestScoresKey, inMemoryStore } from './bug-hunt/progress.ts';
import { levels } from './bug-hunt/catalog.ts';
import { lastViewKey } from './level-list/lastView.ts';
import { openBuiltLesson } from './lessons/openBuiltLesson.tsx';
import { loadRead, markRead } from './lessons/readLessons.ts';
import { takeOver } from './takeOver.tsx';

const lessonId = 'java-arrays';
const address = `/lessons/${lessonId}`;

let root: HTMLElement;

beforeEach(async () => {
  window.history.replaceState(null, '', address);
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  root = document.createElement('div');
  await build(lessonId);
  document.body.replaceChildren(root);
});

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

/** Puts a lesson's page there the way the build writes it. */
async function build(id: string): Promise<void> {
  const builtPage = await openBuiltLesson(id);
  root.innerHTML = renderToString(
    <StrictMode>
      <App builtPage={builtPage} />
    </StrictMode>,
  );
}

/** Takes the page over and gives what React had to correct, which should be nothing. */
async function open(id = lessonId): Promise<unknown[]> {
  const corrections: unknown[] = [];
  await act(() => takeOver(root, id, { onRecoverableError: (error) => corrections.push(error) }));
  return corrections;
}

it('matches the page, even for a reader the build knows nothing about', async () => {
  markRead(window.localStorage, lessonId, true);
  window.localStorage.setItem(
    bestScoresKey,
    JSON.stringify(Object.fromEntries(levels.map(({ id }) => [id, 100]))),
  );
  window.localStorage.setItem(lastViewKey, 'list');
  const heading = screen.getByRole('heading', { level: 1 });
  expect(screen.queryByText('You’ve read this one.')).not.toBeInTheDocument();

  expect(await open()).toEqual([]);
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(await screen.findByText('You’ve read this one.')).toBeInTheDocument();
});

it.each(['db-lost-updates', 'spring-connection-pools', 'react-state', 'python-lists', 'event-loop'])(
  'matches the page of %s, with its drawing and experiment there from the start',
  async (id) => {
    window.history.replaceState(null, '', `/lessons/${id}`);
    await build(id);
    expect(screen.queryByText('Loading an experiment…')).not.toBeInTheDocument();
    expect(await open(id)).toEqual([]);
  },
);

it('leaves the reader where they are', async () => {
  await open();
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(document.body).toHaveFocus();
});

it('makes the button work', async () => {
  expect(screen.queryByRole('button', { name: 'Mark as read' })).not.toBeInTheDocument();
  await open();
  act(() => screen.getByRole('button', { name: 'Mark as read' }).click());
  await waitFor(() => expect(loadRead(window.localStorage)).toEqual([lessonId]));
});

it('keeps the text and says so when the lesson’s files don’t arrive', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await open('no-such-lesson');
  expect(screen.getByText(/Reload the page to get the rest\.$/)).toHaveAttribute('role', 'status');
  expect(screen.getByText(/holds a fixed number of values/)).toBeInTheDocument();
});

it('needs a lesson that exists', async () => {
  await expect(openBuiltLesson('nope')).rejects.toThrow('no lesson called nope');
  expect((await openBuiltLesson(lessonId)).render(inMemoryStore())).toBeTruthy();
});
