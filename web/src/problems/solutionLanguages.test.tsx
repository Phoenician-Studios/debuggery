// @vitest-environment jsdom
import { cleanup, configure, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import type { LanguageId } from '../languages/languages.ts';
import { readSavedLanguage, saveLanguage } from '../languages/savedLanguage.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { LoadOtherSolution } from './loadOtherSolution.ts';
import ProblemSection from './ProblemSection.tsx';
import { OtherSolutionCode, WrittenSolution } from './SolutionCode.tsx';
// Loads every Problem first, so opening one doesn't wait.
import '../test/problems.ts';

configure({ asyncUtilTimeout: 5_000 });
afterEach(cleanup);

function open(problemId: string, language: LanguageId) {
  const store = inMemoryStore();
  saveLanguage(store, language);
  const { container } = render(<ProblemSection problemId={problemId} store={store} />);
  return { store, container };
}

const openSolution = () => userEvent.click(screen.getByText(/^Show a solution/));
const solution = () => screen.findByRole('group', { name: 'Reference solution' });
const language = (name: string) => screen.getByRole('radio', { name: new RegExp(`^${name}`) });

describe('the solution to a Problem', () => {
  it('opens in the reader’s language', async () => {
    const { container } = open('no-repeats', 'java');
    expect(screen.getByText('Show a solution in TypeScript, Java or Python')).toBeInTheDocument();
    await openSolution();
    expect(await solution()).toHaveTextContent('static int longestWithoutRepeat(');
    expect(language('Java')).toBeChecked();
    expect(container).toHaveTextContent('returns false when the set already has the song');
    await expectNoAxeViolations(container);
  });

  it('changes the language for the whole site, and keeps the focus', async () => {
    const { store } = open('no-repeats', 'java');
    await openSolution();
    await userEvent.click(language('Python'));
    expect(await solution()).toHaveTextContent('def longest_without_repeat(');
    expect(language('Python')).toHaveFocus();
    expect(readSavedLanguage(store)).toBe('python');

    await userEvent.click(language('TypeScript'));
    expect(await solution()).toHaveTextContent('export function longestWithoutRepeat(');
  });

  it('says why there’s only one in TypeScript', async () => {
    const { container } = open('search-as-you-type', 'python');
    await openSolution();
    expect(await solution()).toHaveTextContent('export function debounce');
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "This problem only has a solution in TypeScript, because it's about timers in the browser.",
      ),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('doesn’t mention other languages to somebody who reads TypeScript', async () => {
    open('search-as-you-type', 'typescript');
    await openSolution();
    await solution();
    expect(screen.queryByText(/only has a solution/)).not.toBeInTheDocument();
  });
});

describe('the page of a Problem', () => {
  it.each([
    ['java', '/lessons/java-arrays'],
    ['python', '/lessons/python-lists'],
    ['typescript', '/lessons/arrays'],
  ] as const)('links to the lesson for somebody who reads %s', async (reader, address) => {
    open('mailing-batches', reader);
    expect(await screen.findByRole('link', { name: 'Arrays' })).toHaveAttribute('href', address);
  });

  it('says which language you write in', async () => {
    open('no-repeats', 'java');
    expect(screen.getByText('Write your code in TypeScript, then run the tests.')).toBeVisible();
  });
});

describe('the notes about one language', () => {
  const headings = () => screen.getAllByRole('heading').map(({ textContent }) => textContent);

  it('come after what’s true in every language, and before the last question', async () => {
    open('no-repeats', 'java');
    await openSolution();
    await solution();
    expect(headings().slice(-3)).toEqual([
      'In Java',
      'Time and space complexity',
      'Mistakes the hidden tests look for',
    ]);
  });

  it('are there for TypeScript as well', () => {
    render(
      <WrittenSolution code="new Map();" language="typescript" notes="A `Map` keeps its order.">
        <p>Count with a map.</p>
      </WrittenSolution>,
    );
    expect(headings()).toEqual(['In TypeScript']);
    expect(screen.getByText('Count with a map.')).toBeInTheDocument();
    expect(screen.getByText(/keeps its order\.$/)).toBeInTheDocument();
  });

  it('are left out when there’s nothing to say', () => {
    render(
      <WrittenSolution code="new Map();" language="typescript">
        Count with a map.
      </WrittenSolution>,
    );
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

describe('a solution on its way', () => {
  const show = (load: LoadOtherSolution) =>
    render(
      <OtherSolutionCode problemId="no-repeats" language="java" load={load}>
        <p>Keep a window over the list.</p>
      </OtherSolutionCode>,
    );

  it('says that it’s loading', () => {
    show(() => new Promise(() => undefined));
    expect(screen.getByRole('status')).toHaveTextContent('Loading the Java solution…');
    expect(screen.getByText('Keep a window over the list.')).toBeInTheDocument();
  });

  it('says what to do when it doesn’t arrive', async () => {
    const { container } = show(() => Promise.reject(new Error('Offline')));
    expect(await screen.findByText(/^The Java solution didn’t load\./)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Your code is saved');
    await expectNoAxeViolations(container);
  });
});
