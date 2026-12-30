// @vitest-environment jsdom
import { cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { currentAddress } from '../addresses/currentAddress.ts';
import { App } from '../App.tsx';
import { findLesson } from '../catalog/lessons.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { colorCode } from '../code/colorCode.ts';
import { saveLanguage } from '../languages/savedLanguage.ts';
import { openBuiltPage } from '../openBuiltPage.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { LessonPart } from './lesson.ts';
import { LessonPage } from './LessonPage.tsx';
import { loadLessonParts } from './loadLessonParts.ts';

vi.mock('../catalog/lessons.ts', { spy: true });
vi.mock('./loadLessonParts.ts', { spy: true });

// These render the real editor, which a busy machine takes a while to load.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

const lesson: LessonSpec = {
  id: 'greetings',
  track: 'system-design',
  stage: 'where-to-start',
  order: 1,
  title: 'Greetings',
  summary: 'How a program says hello.',
  minutes: 5,
  buildsOn: [],
  terms: [],
  concepts: ['functions'],
  inEveryLanguage: true,
};

const code = {
  typescript: "console.log('hello');",
  java: 'void main() {\n  IO.println("hello");\n}',
  python: 'print("hello")',
};

const parts: LessonPart[] = [
  { kind: 'prose', html: '<h2 id="section-hello">Hello</h2>', sections: [] },
  {
    kind: 'example-in-every-language',
    code,
    colored: {
      typescript: colorCode(code.typescript, 'typescript'),
      java: colorCode(code.java, 'java'),
      python: colorCode(code.python, 'python'),
    },
    output: { typescript: 'hello', java: 'hello', python: 'hello' },
  },
  { kind: 'prose', html: '<h2 id="section-goodbye">Goodbye</h2>', sections: [] },
];

/** Opens the site at an address, with the lesson above in its catalog. */
async function open(address: string) {
  window.history.replaceState(null, '', address);
  const view = render(<App />);
  await screen.findByRole('button', { name: 'Mark as read' });
  return view;
}

const language = (name: string) => screen.getByRole('radio', { name: new RegExp(`^${name}`) });
const example = (name: string) => within(screen.getByRole('region', { name }));

let scrolled = 0;

beforeEach(() => {
  vi.mocked(findLesson).mockReturnValue(lesson);
  vi.mocked(loadLessonParts).mockResolvedValue(parts);
  window.scrollTo = vi.fn();
  scrolled = 0;
  window.scrollBy = vi.fn((options) => void (scrolled += (options as ScrollToOptions).top ?? 0));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('opens in TypeScript, with examples to run', async () => {
  const { container } = render(
    <LessonPage
      lesson={lesson}
      language={undefined}
      ready={{ lesson, parts }}
      store={inMemoryStore()}
      // jsdom has no Workers, so this runs the code right here.
      startRun={(project) => ({ result: runInPlace(project), stop: () => undefined })}
    />,
  );
  expect(language('TypeScript')).toBeChecked();
  const run = example('Example 1, in TypeScript').getByRole('button', { name: 'Run it' });
  await userEvent.click(run);
  expect(
    await example('Example 1, in TypeScript').findByText('Your run prints'),
  ).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('switches every example to another language, and saves the choice', async () => {
  const { container } = await open('/lessons/greetings');
  const heading = screen.getByRole('heading', { level: 1 });
  const steps = window.history.length;

  await userEvent.click(language('Java'));
  expect(language('Java')).toBeChecked();
  expect(language('Java')).toHaveFocus();
  expect(example('Example 1, in Java').getByRole('group')).toHaveTextContent('IO.println("hello")');
  expect(example('Example 1, in Java').getByText('hello')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
  expect(currentAddress()).toBe('/lessons/greetings#java');
  // The page is still the same one, and Back leaves it.
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(window.history.length).toBe(steps);
  await expectNoAxeViolations(container);

  cleanup();
  await open('/lessons/greetings');
  expect(language('Java')).toBeChecked();
});

it('shows what the version in the chosen language prints', async () => {
  const output = { typescript: 'from Drizzle', java: 'from Hibernate', python: 'from SQLAlchemy' };
  vi.mocked(loadLessonParts).mockResolvedValue(
    parts.map((part) => (part.kind === 'example-in-every-language' ? { ...part, output } : part)),
  );
  const { container } = await open('/lessons/greetings');
  expect(example('Example 1, in TypeScript').getByText('from Drizzle')).toBeInTheDocument();

  await userEvent.click(language('Java'));
  expect(example('Example 1, in Java').getByText('from Hibernate')).toBeInTheDocument();
  expect(screen.queryByText('from Drizzle')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it("only shows code that needs a database, and says why it doesn't run here", async () => {
  vi.mocked(findLesson).mockReturnValue({
    ...lesson,
    track: 'databases',
    stage: 'asking-for-rows',
  });
  const { container } = await open('/lessons/greetings');
  expect(example('Example 1, in TypeScript').getByRole('group')).toHaveTextContent('console.log');
  expect(screen.queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
  expect(screen.getByText(/needs a database/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('opens in the language its address names, whatever the reader chose last', async () => {
  saveLanguage(window.localStorage, 'java');
  await open('/lessons/greetings#python');
  expect(language('Python')).toBeChecked();
  expect(example('Example 1, in Python').getByRole('group')).toHaveTextContent('print("hello")');
});

it('keeps the section being read where it is when longer code comes in above it', async () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(rectOfGoodbye);
  await open('/lessons/greetings');
  await userEvent.click(language('Java'));
  expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 40, behavior: 'instant' });
});

it('is written in TypeScript by the build, and opens in the language chosen last', async () => {
  saveLanguage(window.localStorage, 'java');
  window.history.replaceState(null, '', '/lessons/greetings');
  const app = <App builtPage={await openBuiltPage('/lessons/greetings')} />;
  const page = document.createElement('div');
  page.innerHTML = renderToString(app);
  document.body.append(page);
  expect(example('Example 1, in TypeScript').getByRole('group')).toHaveTextContent('console.log');
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();

  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(rectOfGoodbye);
  const onRecoverableError = vi.fn();
  render(app, { container: page, hydrate: true, onRecoverableError });
  expect(language('Java')).toBeChecked();
  expect(example('Example 1, in Java').getByRole('group')).toHaveTextContent('void main');
  expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 40, behavior: 'instant' });
  expect(onRecoverableError).not.toHaveBeenCalled();
});

/** The last heading is under the code: 20 px down in TypeScript and 60 px in Java, before scrolling. */
function rectOfGoodbye(this: Element): DOMRect {
  const linesAbove = document.body.textContent.includes('void main') ? 3 : 1;
  const top = this.id === 'section-goodbye' ? linesAbove * 20 - scrolled : 0;
  return { top } as DOMRect;
}
