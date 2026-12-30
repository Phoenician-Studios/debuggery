// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { currentAddress } from '../addresses/currentAddress.ts';
import { App } from '../App.tsx';
import { languageKey } from '../languages/savedLanguage.ts';
import { loadRead, markRead } from '../lesson-links/readLessons.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { LessonPart } from './lesson.ts';
import { loadLessonParts } from './loadLessonParts.ts';

// The real ones, unless a test wants one to be late or missing.
vi.mock('./loadLessonParts.ts', { spy: true });

// These render the real editor, which a busy machine takes a while to load.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

/** Opens a lesson's page and waits for its text. */
async function open(address: string) {
  window.history.replaceState(null, '', address);
  const view = render(<App />);
  await screen.findByRole('button', { name: 'Mark as read' });
  return view;
}

const language = (name: string) => screen.queryByRole('radio', { name: new RegExp(`^${name}`) });

it.each([
  ['/lessons/variables', 'TypeScript', 'type inference'],
  ['/lessons/java-variables', 'Java', 'NullPointerException'],
  ['/lessons/python-variables', 'Python', 'floor division'],
])('opens %s in its own language', async (address, name, inItsText) => {
  const { container } = await open(address);
  expect(language(name)).toBeChecked();
  expect(screen.getAllByRole('radio')).toHaveLength(3);
  expect(screen.getAllByText(inItsText)).not.toEqual([]);
  await expectNoAxeViolations(container);
});

it('has no switch on a lesson about one language', async () => {
  await open('/lessons/java-streams');
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
});

it('switches to the same lesson in another language, at that lesson’s address', async () => {
  const { container } = await open('/lessons/variables');
  const heading = screen.getByRole('heading', { level: 1 });
  const steps = window.history.length;

  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  expect(currentAddress()).toBe('/lessons/java-variables');
  expect(await screen.findAllByText('NullPointerException')).not.toEqual([]);
  expect(screen.queryByText('type inference')).not.toBeInTheDocument();
  expect(language('Java')).toBeChecked();
  expect(language('Java')).toHaveFocus();
  // The page is still the same one, and Back leaves it.
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(window.history.length).toBe(steps);
  await expectNoAxeViolations(container);
});

it('saves the language for the data structure pages, and lets the address decide here', async () => {
  await open('/lessons/variables');
  await userEvent.click(screen.getByRole('radio', { name: /^Python/ }));
  expect(window.localStorage.getItem(languageKey)).toBe('python');

  cleanup();
  await open('/lessons/variables');
  expect(language('TypeScript')).toBeChecked();
});

it('belongs to the track of the language that’s chosen', async () => {
  await open('/lessons/variables');
  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  expect(await screen.findByRole('link', { name: '← Java' })).toHaveAttribute(
    'href',
    '/#/lessons/track/java/the-basics',
  );
  const list = within(screen.getByRole('navigation', { name: 'Java, all lessons' }));
  expect(list.getByText('Variables and types').closest('a')).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(screen.getByRole('link', { name: /^Next lesson: / })).toHaveAttribute(
    'href',
    expect.stringMatching(/^\/lessons\/java-/),
  );
  expect(document.title).toMatch(/^Variables and types · Java\b/);
});

it('marks a lesson as read in one language, and keeps what was read before', async () => {
  markRead(window.localStorage, 'python-variables', true);
  await open('/lessons/variables');
  await userEvent.click(screen.getByRole('button', { name: 'Mark as read' }));
  expect(screen.getByText('You’ve read this one.')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  expect(await screen.findByRole('button', { name: 'Mark as read' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('radio', { name: /^Python/ }));
  expect(await screen.findByRole('button', { name: 'Mark as unread' })).toBeInTheDocument();
  expect(loadRead(window.localStorage).toSorted()).toEqual(['python-variables', 'variables']);
});

it('ignores a language that arrives after the reader has chosen another one', async () => {
  await open('/lessons/variables');
  let arrive: (parts: LessonPart[]) => void = () => undefined;
  const late = new Promise<LessonPart[]>((resolve) => (arrive = resolve));
  vi.mocked(loadLessonParts).mockReturnValueOnce(late);
  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  await userEvent.click(screen.getByRole('radio', { name: /^Python/ }));
  expect(await screen.findByText('floor division')).toBeInTheDocument();

  await act(async () => arrive([{ kind: 'prose', html: '<p>Late</p>', sections: [] }]));
  expect(screen.queryByText('Late')).not.toBeInTheDocument();
  expect(screen.getByText('floor division')).toBeInTheDocument();
  expect(currentAddress()).toBe('/lessons/python-variables');
});

it('keeps the text and says so when a language can’t be downloaded', async () => {
  const { container } = await open('/lessons/variables');
  // After a release, for example, the file has another name.
  vi.mocked(loadLessonParts).mockRejectedValueOnce(new Error('Not found'));
  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  const notice = await screen.findByText(/^The Java version didn’t load/);
  expect(notice).toHaveRole('status');
  expect(within(notice).getByRole('link', { name: 'open its own page' })).toHaveAttribute(
    'href',
    '/lessons/java-variables',
  );
  expect(screen.getByText('type inference')).toBeInTheDocument();
  expect(language('TypeScript')).toBeChecked();
  expect(currentAddress()).toBe('/lessons/variables');
  await expectNoAxeViolations(container);

  await userEvent.click(screen.getByRole('radio', { name: /^Java/ }));
  expect(await screen.findByText('wrapper class')).toBeInTheDocument();
  expect(notice).toBeEmptyDOMElement();
});
