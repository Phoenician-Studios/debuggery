import { describe, expect, it } from 'vitest';
import { findPages } from './findPages.ts';
import { searchedSubjects, type Subject, type SubjectPage } from './categories.ts';

const page = (title: string, summary: string, ...terms: string[]): SubjectPage => ({
  id: title,
  title,
  summary,
  terms,
  minutes: 5,
  href: `/#/${title}`,
  startHref: '/#/',
  depth: 'basics',
});

const subject = (name: string, ...pages: SubjectPage[]): Subject => ({
  id: name,
  name,
  about: '',
  href: '/#/',
  unit: 'lessons',
  pages,
});

const subjects = [
  subject(
    'JavaScript',
    page('Generics', 'Functions that work for many types.'),
    page('What is this?', 'Four ways to call a function.'),
    page('Waiting for things', 'What await does.', 'async/await', 'Promise.all'),
  ),
  subject(
    'Java',
    page('Generics', 'Why a list of integers is not a list of numbers.'),
    page('Queues', 'First come, first served.'),
    page('Too many queries', 'A hundred questions.', 'N+1'),
    page('Counting', 'A queue at the till.', "Little's law", 'dead-letter queue'),
  ),
];

const titles = (search: string) => findPages(search, subjects).map(({ page }) => page.title);

describe('findPages', () => {
  it('finds nothing without a word to look for', () => {
    expect(titles('')).toEqual([]);
    expect(titles(' ? ')).toEqual([]);
  });

  it('looks at titles, summaries and other names, and wants every word', () => {
    expect(titles('hundred')).toEqual(['Too many queries']);
    expect(titles('n+1')).toEqual(['Too many queries']);
    expect(titles('too many giraffes')).toEqual([]);
  });

  it('puts a title before another name, and another name before a summary', () => {
    expect(titles('queue')).toEqual(['Queues', 'Counting']);
    expect(titles('many')).toEqual(['Too many queries', 'Generics']);
  });

  it('puts a whole word before the start of a longer one', () => {
    const found = findPages('java generics', subjects);
    expect(found.map(({ subject }) => subject.name)).toEqual(['Java', 'JavaScript']);
  });

  it('finds a word from its start or its plural, but not from its middle', () => {
    expect(titles('gener')).toEqual(['Generics', 'Generics']);
    expect(titles('letters')).toEqual(['Counting']);
    expect(titles('eneric')).toEqual([]);
  });

  it('forgives capitals, hyphens, curly quotes and punctuation', () => {
    expect(titles('Dead-Letter')).toEqual(['Counting']);
    expect(titles('little’s law')).toEqual(['Counting']);
    expect(titles('what is this')).toEqual(['What is this?']);
    expect(titles('Promise.all()')).toEqual(['Waiting for things']);
  });

  it.each([
    ['idempotency', 'Idempotency'],
    ['N+1', 'The N+1 query problem'],
    ['CAP theorem', 'Network partitions and the CAP theorem'],
    ['BFS', 'Breadth-first and depth-first search'],
    ['priority queue', 'Heaps'],
    ['path compression', 'Union-find'],
    ['topological sort', 'Graphs'],
    ['longest common subsequence', 'Dynamic programming'],
    ['open addressing', 'Hash maps'],
    ['circular buffer', 'Queues'],
    ['pruning', 'Backtracking'],
    ['modulo', 'Remainders and modulo'],
    ['big o', 'Big O notation'],
    ['useEffect', 'Effects'],
    ['token bucket', 'Rate limiting'],
    ['p-value', 'A/B tests and sampling'],
    ['@SpringBootTest', 'Testing a Spring application'],
  ])('knows what people usually call it: %s', (search, title) => {
    const titles = findPages(search, searchedSubjects).map(({ page }) => page.title);
    // Once, although some subjects share pages.
    expect(titles.filter((each) => each === title)).toHaveLength(1);
  });
});
