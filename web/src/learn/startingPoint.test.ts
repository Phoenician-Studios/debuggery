import { describe, expect, it } from 'vitest';
import type { Depth } from './depth.ts';
import type { Subject, SubjectPage } from './shelves.ts';
import { sortForDepth, startingPoint } from './startingPoint.ts';

const page = (id: string, depth: Depth): SubjectPage => ({
  id,
  title: id,
  summary: '',
  terms: [],
  minutes: 5,
  href: `#/${id}`,
  startHref: '#/',
  depth,
});

const subject = (id: string, ...pages: SubjectPage[]): Subject => ({
  id,
  name: id,
  about: '',
  href: '#/',
  unit: 'lessons',
  pages,
});

const values = page('values', 'basics');
const types = page('types', 'everyday');
const testing = page('testing', 'everyday');
const language = subject('language', values, types, testing);

describe('startingPoint', () => {
  it('is the first unread page at that depth', () => {
    const pages = [types, testing];
    expect(startingPoint(language, 'everyday', [])).toEqual({ first: types, pages });
    expect(startingPoint(language, 'everyday', ['types'])).toEqual({ first: testing, pages });
  });

  it('goes back to the first page once they are all read', () => {
    expect(startingPoint(language, 'everyday', ['types', 'testing'])?.first).toBe(types);
  });

  it('is missing when the subject has nothing at that depth', () => {
    expect(startingPoint(language, 'deep', [])).toBeUndefined();
  });
});

describe('sortForDepth', () => {
  const costs = subject('costs', page('costs', 'basics'));
  const scale = subject('scale', page('scale', 'deep'), page('sizes', 'basics'));
  const shelf = { name: 'Shelf', color: 'red', subjects: [costs, language, scale] };

  it('keeps the usual order when everything is shown', () => {
    expect(sortForDepth(shelf, undefined)).toEqual([costs, language, scale]);
  });

  it('moves the subjects without that depth to the end, and keeps the rest in order', () => {
    expect(sortForDepth(shelf, 'basics')).toEqual([costs, language, scale]);
    expect(sortForDepth(shelf, 'deep')).toEqual([scale, costs, language]);
  });
});
