import { describe, expect, it } from 'vitest';
import { levels } from '../catalog/levels.ts';
import { findLesson } from '../catalog/lessons.ts';
import { opensWithDefinition } from '../lessons/definition.ts';
import { findProblem } from '../catalog/problems.ts';
import { getsNoEasier } from '../subjects/depth.ts';
import { loadTopicContent } from './loadTopicContent.ts';
import { topics } from '../catalog/topics.ts';
import { subjects } from '../subjects/topicSubjects.ts';
import { topicSpecSchema } from '../catalog/topicSpec.ts';

const spec = {
  id: 'pile',
  order: 1,
  depth: 'basics',
  title: 'Piles',
  summary: 'Things on things.',
  minutes: 3,
  problems: [],
  builds: [
    { id: 'one', title: 'One way' },
    { id: 'two', title: 'Another way' },
  ],
  costs: [{ operation: 'Add', costs: ['O(1)', 'O(n)'], why: 'Because.' }],
};

describe('topicSpecSchema', () => {
  it('accepts a cost for every build', () => {
    expect(topicSpecSchema.safeParse(spec).success).toBe(true);
  });

  it('says what n is, unless the topic has letters of its own', () => {
    const sizes = [{ letter: 'k', meaning: 'how long the word is' }];
    expect(topicSpecSchema.parse(spec).sizes).toEqual([
      { letter: 'n', meaning: 'how many items there are' },
    ]);
    expect(topicSpecSchema.parse({ ...spec, sizes }).sizes).toEqual(sizes);
  });

  it('lets only a page about costs leave the cost table out', () => {
    expect(topicSpecSchema.safeParse({ ...spec, kind: 'cost', costs: [] }).success).toBe(true);
    expect(topicSpecSchema.safeParse({ ...spec, costs: [] }).success).toBe(false);
  });

  it.each([
    ['a missing cost', { ...spec, costs: [{ ...spec.costs[0], costs: ['O(1)'] }] }],
    ['only one way to build it', { ...spec, builds: spec.builds.slice(0, 1) }],
  ])('refuses %s', (_name, broken) => {
    expect(topicSpecSchema.safeParse(broken).success).toBe(false);
  });
});

describe('the topics', () => {
  it('each have an order of their own', () => {
    expect(new Set(topics.map(({ order }) => order)).size).toBe(topics.length);
  });

  const groups = Object.values(subjects).flatMap((subject) => subject.groups);
  it.each(groups)('start with the basics and get no easier: $title', ({ kind }) => {
    const order = topics.filter((topic) => topic.kind === kind).map(({ depth }) => depth);
    expect(order[0]).toBe('basics');
    expect(getsNoEasier(order)).toBe(true);
  });

  it('only point to problems that exist', () => {
    const ids = topics.flatMap(({ problems }) => problems);
    expect(ids.filter((id) => !findProblem(id))).toEqual([]);
  });

  it('open with a definition', async () => {
    const without = await Promise.all(
      topics.map(async ({ id }) =>
        opensWithDefinition((await loadTopicContent(id)).overviewHtml) ? [] : [id],
      ),
    );
    expect(without.flat()).toEqual([]);
  });

  it('name every column of their tables', async () => {
    const contents = await Promise.all(topics.map(({ id }) => loadTopicContent(id)));
    const unnamed = topics.filter((_topic, index) =>
      JSON.stringify(contents[index]).includes('<th></th>'),
    );
    expect(unnamed.map(({ id }) => id)).toEqual([]);
  });

  it('only link to lessons that exist', async () => {
    const contents = await Promise.all(topics.map(({ id }) => loadTopicContent(id)));
    const links = JSON.stringify(contents).matchAll(/\/lessons\/([a-z0-9-]+)/g);
    const ids = [...links].map(([, id]) => id ?? '');
    expect(ids).not.toEqual([]);
    expect(ids.filter((id) => !findLesson(id))).toEqual([]);
  });

  it('never name a Level', async () => {
    const contents = await Promise.all(topics.map(({ id }) => loadTopicContent(id)));
    const text = JSON.stringify([topics, contents]);
    expect(levels.filter(({ id, title }) => text.includes(title) || text.includes(id))).toEqual([]);
  });
});
