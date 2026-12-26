// @vitest-environment jsdom
import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { currentAddress } from './addresses/currentAddress.ts';
import { App } from './App.tsx';
import { bestScoresKey } from './bug-hunt/progress.ts';
import { levels } from './bug-hunt/catalog.ts';
import { languageKey } from './dsa/savedLanguage.ts';
import { saveChoice } from './interview-plan/choice.ts';
import { lastViewKey } from './level-list/lastView.ts';
import { loadRead, markRead } from './lessons/readLessons.ts';
import { openBuiltPage } from './openBuiltPage.ts';
import { saveDraft, saveSolved } from './problems/notebook.ts';
import { takeOver } from './takeOver.tsx';
import { required } from './test/required.ts';
import { saveBriefWidth } from './workspace/briefWidth.ts';

const lessonId = 'java-arrays';
const lesson = `/lessons/${lessonId}`;

let root: HTMLElement;
let app: Root | undefined;

/** Shows a page the way the build wrote it. */
async function arriveAt(address: string) {
  window.history.replaceState(null, '', address);
  root = document.createElement('div');
  const [page = ''] = address.split('#');
  const builtPage = await openBuiltPage(page);
  root.innerHTML = renderToString(
    <StrictMode>
      <App builtPage={builtPage} />
    </StrictMode>,
  );
  document.body.replaceChildren(root);
}

beforeEach(async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  await arriveAt(lesson);
});

afterEach(() => {
  // Or it would notice that the next test is at another address.
  act(() => app?.unmount());
  app = undefined;
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

/** Takes the page over and gives what React had to correct, which should be nothing. */
async function open(page = lesson): Promise<unknown[]> {
  const corrections: unknown[] = [];
  await act(async () => {
    app = await takeOver(root, page, { onRecoverableError: (error) => corrections.push(error) });
  });
  return corrections;
}

it('matches the page, even for a reader the build knows nothing about', async () => {
  markRead(window.localStorage, lessonId, true);
  window.localStorage.setItem(
    bestScoresKey,
    JSON.stringify(Object.fromEntries(levels.map(({ id }) => [id, 100]))),
  );
  window.localStorage.setItem(lastViewKey, 'list');
  saveChoice(window.localStorage, { job: 'backend', stack: 'java', days: 3, minutesPerDay: 60 });
  const heading = screen.getByRole('heading', { level: 1 });
  expect(screen.queryByText('You’ve read this one.')).not.toBeInTheDocument();

  expect(await open()).toEqual([]);
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(await screen.findByText('You’ve read this one.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Interview Plan' })).toBeInTheDocument();
});

it.each([
  '/lessons/db-lost-updates',
  '/lessons/spring-connection-pools',
  '/lessons/react-state',
  '/lessons/python-lists',
  '/lessons/event-loop',
  '/lessons/browser-layout',
  '/dsa/hash-map',
  '/dsa/binary-search',
  '/big-o/common-costs',
  '/problems/connect-once',
  '/problems/count-the-puddles',
])('matches %s, with its drawing and experiment there from the start', async (address) => {
  await arriveAt(address);
  expect(screen.queryByText('Loading an experiment…')).not.toBeInTheDocument();
  expect(await open(address)).toEqual([]);
});

it.each([
  ['the reader chose last', '/dsa/stack', 'java'],
  ['the address names', '/dsa/stack#java', 'python'],
])('opens a topic in TypeScript, and then in the language %s', async (_, address, saved) => {
  window.localStorage.setItem(languageKey, saved);
  await arriveAt(address);
  const heading = screen.getByRole('heading', { level: 1, name: 'Stacks' });
  expect(screen.getByRole('heading', { name: /^In TypeScript/ })).toBeInTheDocument();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();

  expect(await open('/dsa/stack')).toEqual([]);
  expect(screen.getByRole('heading', { name: /^In Java/ })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /^Java/ })).toBeChecked();
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
});

it('switches a topic to another language without leaving the page', async () => {
  await arriveAt('/dsa/stack');
  const heading = screen.getByRole('heading', { level: 1 });
  await open('/dsa/stack');
  act(() => screen.getByRole('radio', { name: /^Python/ }).click());
  expect(screen.getByRole('heading', { name: /^In Python/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(currentAddress()).toBe('/dsa/stack#python');
});

it('opens a Problem with its starter code, and then the way this player left it', async () => {
  saveDraft(window.localStorage, 'connect-once', 'export const once = 1;');
  saveSolved(window.localStorage, 'connect-once');
  saveBriefWidth(window.localStorage, 30);
  await arriveAt('/problems/connect-once');
  const statement = screen.getByText(/ask for the database connection/);
  expect(screen.getByRole('group', { name: 'Your code' })).toHaveTextContent('Not written yet');
  expect(screen.queryByRole('heading', { name: 'Solved' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Run the tests' })).not.toBeInTheDocument();

  expect(await open('/problems/connect-once')).toEqual([]);
  expect(screen.getByText(/ask for the database connection/)).toBe(statement);
  expect(await screen.findByRole('textbox', { name: 'Your code' })).toHaveTextContent(
    'export const once = 1;',
  );
  expect(screen.getByRole('heading', { name: 'Solved' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Run the tests' })).toBeInTheDocument();
  expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '30');
});

it('leaves the reader where they are', async () => {
  await open();
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(document.body).toHaveFocus();
});

it('asks how an answer went when its points were opened before the app arrived', async () => {
  await arriveAt('/lessons/java-equality');
  required(root.querySelector<HTMLDetailsElement>('.prose details'), 'the points').open = true;
  expect(await open('/lessons/java-equality')).toEqual([]);
  expect(screen.getByRole('group', { name: 'Did you cover the points?' })).toBeInTheDocument();
});

it('makes the button work', async () => {
  expect(screen.queryByRole('button', { name: 'Mark as read' })).not.toBeInTheDocument();
  await open();
  act(() => screen.getByRole('button', { name: 'Mark as read' }).click());
  await waitFor(() => expect(loadRead(window.localStorage)).toEqual([lessonId]));
});

it('keeps the text and says so when the lesson’s files don’t arrive', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await open('/lessons/no-such-lesson');
  expect(screen.getByText(/Reload the page to get the rest\.$/)).toHaveAttribute('role', 'status');
  expect(screen.getByText(/holds a fixed number of values/)).toBeInTheDocument();
});

it.each([
  ['/lessons/nope', 'no lesson called nope'],
  ['/dsa/nope', 'no topic called nope'],
  ['/#/bugs', 'no page for /#/bugs'],
])('needs a page that the build writes, not %s', async (address, message) => {
  await expect(openBuiltPage(address)).rejects.toThrow(message);
});
