import { describe, expect, it } from 'vitest';
import type { ConceptId } from '../concepts/concepts.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { minutesOf } from '../interviews/interview.ts';
import { chatApp } from '../interviews/chat-app/chatApp.ts';
import { newsFeed } from '../interviews/news-feed/newsFeed.ts';
import { rateLimiter } from '../interviews/rate-limiter/rateLimiter.ts';
import { lessons } from '../lessons/catalog.ts';
import { problems } from '../problems/catalog.ts';
import { topics } from '../dsa/catalog.ts';
import { dailyMinutes, dayCounts, firstChoice, jobs, type PlanChoice } from './choice.ts';
import type { Finished } from './finished.ts';
import { currentDay, gapsFor, pagesFor, planFor, practiceLeft, questionsToRepeat } from './plan.ts';
import { minutesOfDay } from './planDays.ts';
import { interviewMinutes, type PlanPage } from './planItems.ts';

const lists = jobs.flatMap(({ id: job, stacks }) =>
  stacks.map(({ id: stack }) => ({ job, stack, name: `${job}, ${stack}` })),
);
const choices = lists.flatMap(({ job, stack, name }) =>
  dayCounts.flatMap((days) =>
    dailyMinutes.map((minutesPerDay) => ({
      choice: { job, stack, days, minutesPerDay } satisfies PlanChoice,
      name: `${name}, ${days} days, ${minutesPerDay} minutes`,
    })),
  ),
);

const lessonIds = (ids: readonly string[]) => ids.map((id) => `lesson:${id}`);
// The lists the site shows leave the lessons of these out.
const specs = import.meta.glob<{ lessons?: string[] }>(
  ['../../../incidents/*/incident.json', '../../../reviews/*/review.json'],
  { eager: true, import: 'default' },
);
/** What has to come before a page, if the plan has it. */
const needs: Readonly<Record<string, readonly string[]>> = Object.fromEntries([
  ...lessons.map(({ id, buildsOn }) => [`lesson:${id}`, lessonIds(buildsOn)]),
  ...levels.map(({ id, lessons: ids }) => [`level:${id}`, lessonIds(ids)]),
  ...Object.entries(specs).map(([path, { lessons: ids = [] }]) => {
    const [, kind, id] = /(incident|review)s\/([a-z0-9-]+)\//.exec(path) ?? [];
    return [`${kind}:${id}`, lessonIds(ids)];
  }),
]);

/** The Problems that a page prepares for: a lesson by its Concepts, a topic by its own list. */
const preparesFor: Readonly<Record<string, readonly string[]>> = Object.fromEntries([
  ...lessons.map((lesson) => [
    `lesson:${lesson.id}`,
    problemsAbout((concept) => lesson.concepts.includes(concept)),
  ]),
  ...topics.map((topic) => [
    `topic:${topic.id}`,
    [...(topic.problems ?? []), ...problemsAbout((concept) => concept === topic.id)],
  ]),
]);

function problemsAbout(isConcept: (concept: ConceptId) => boolean): string[] {
  return problems.filter(({ concepts }) => concepts.some(isConcept)).map(({ id }) => id);
}

describe.each(lists)('the list for $name', ({ job, stack }) => {
  const ids = pagesFor(job, stack).map(({ id }) => id as string);

  it('has nothing twice', () => {
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it('puts everything after what it builds on', () => {
    const tooEarly = ids.flatMap((id, index) =>
      (needs[id] ?? []).filter((need) => ids.indexOf(need) > index).map((need) => [id, need]),
    );
    expect(tooEarly).toEqual([]);
  });

  it('teaches something about each Problem before it asks for it', () => {
    const untaught = ids.filter((id, index) => {
      const [kind, problem = ''] = id.split(':');
      if (kind !== 'problem') return false;
      return !ids.slice(0, index).some((page) => preparesFor[page]?.includes(problem));
    });
    expect(untaught).toEqual([]);
  });

  it('puts the lesson on sliding windows before the Problems that need one', () => {
    const first = problems
      .filter(({ concepts }) => concepts.includes('sliding-window'))
      .map(({ id }) => ids.indexOf(`problem:${id}`))
      .filter((index) => index !== -1);
    if (first.length === 0) return;
    expect(ids.slice(0, Math.min(...first))).toContain('lesson:sliding-windows');
  });

  it('has a question for every data structure page, which is how it gets ticked off', () => {
    const topicPages = pagesFor(job, stack).filter(({ id }) => id.startsWith('topic:'));
    expect(topicPages.filter(({ questionId }) => !questionId)).toEqual([]);
  });
});

describe.each(choices)('the plan for $name', ({ choice }) => {
  const { studyDays, isShort } = planFor(choice);
  const wanted = Math.max(1, choice.days - 1);
  const activities = studyDays.map((day) => new Set(day.map(({ item }) => item.activity)));

  it('keeps to the days and the time', () => {
    expect(studyDays.length).toBeLessThanOrEqual(wanted);
    expect(isShort).toBe(studyDays.length < wanted);
    expect(studyDays.map(minutesOfDay).filter((time) => time > choice.minutesPerDay)).toEqual([]);
  });

  it('gives every page its whole time, and only once', () => {
    const tasks = studyDays.flat();
    const finishing = tasks.filter(({ isFinished }) => isFinished).map(({ item }) => item);
    expect(new Set(finishing).size).toBe(finishing.length);
    for (const item of finishing) {
      const parts = tasks.filter((task) => task.item === item);
      expect(parts.reduce((sum, { minutes }) => sum + minutes, 0)).toBe(item.minutes);
    }
    expect(tasks.every(({ item }) => finishing.includes(item))).toBe(true);
  });

  it('starts with something to say, and something to write or debug', () => {
    expect(activities[0]).toEqual(new Set(['read', 'practice']));
    expect(studyDays[0]?.some(({ item }) => item.questionId)).toBe(true);
  });

  it('never goes two days without practice', () => {
    const without = activities.map((day) => !day.has('practice'));
    expect(without.some((isMissing, day) => isMissing && without[day + 1])).toBe(false);
    if (choice.minutesPerDay >= 60) expect(without).not.toContain(true);
  });
});

const page = (id: PlanPage['id'], hasQuestion = false): PlanPage => ({
  ...{ id, activity: 'read', action: 'Read', title: id, minutes: 10, href: '/' },
  ...(hasQuestion && { questionId: id.replace(':', '/') }),
});
const day = (...items: PlanPage[]) =>
  items.map((item) => ({ item, minutes: 10, isContinued: false, isFinished: true }));
const finished = (ids: string[] = [], had: string[] = []): Finished => ({
  isDone: ({ id }) => ids.includes(id),
  marks: { had, again: [] },
});
const plan = {
  studyDays: [day(page('lesson:a', true), page('lesson:b')), day(page('lesson:c', true))],
  hasReviewDay: true,
  isShort: false,
};

it('only has days without practice in plans of 30 minutes a day, and none without a question', () => {
  const onlyReading = choices.flatMap(({ choice }) =>
    planFor(choice)
      .studyDays.filter((tasks) => tasks.every(({ item }) => item.activity === 'read'))
      .map((tasks) => ({ choice, tasks })),
  );
  expect(onlyReading.every(({ choice }) => choice.minutesPerDay === 30)).toBe(true);
  expect(onlyReading.every(({ tasks }) => tasks.some(({ item }) => item.questionId))).toBe(true);
});

describe('currentDay', () => {
  it('is the first day with something left to do', () => {
    expect(currentDay(plan, finished())).toBe(0);
    expect(currentDay(plan, finished(['lesson:a', 'lesson:c'], ['lesson/a']))).toBe(0);
    expect(currentDay(plan, finished(['lesson:a', 'lesson:b'], ['lesson/a']))).toBe(1);
    expect(
      currentDay(plan, finished(['lesson:a', 'lesson:b', 'lesson:c'], ['lesson/a', 'lesson/c'])),
    ).toBe(2);
  });

  it('waits for the questions, too', () => {
    expect(currentDay(plan, finished(['lesson:a', 'lesson:b']))).toBe(0);
  });

  it('doesn’t wait for practice that goes on the next day', () => {
    const started = day(page('problem:a')).map((task) => ({ ...task, isFinished: false }));
    expect(currentDay({ ...plan, studyDays: [started, day(page('problem:a'))] }, finished())).toBe(
      1,
    );
  });
});

describe('questionsToRepeat', () => {
  const repeated = (marks: Finished['marks'], minutes = 30) =>
    questionsToRepeat(plan, marks, minutes).map(({ id }) => id);

  it('starts with the ones to see again, then the ones not answered, then the rest', () => {
    expect(repeated({ had: [], again: [] })).toEqual(['lesson:a', 'lesson:c']);
    expect(repeated({ had: [], again: ['lesson/c'] })).toEqual(['lesson:c', 'lesson:a']);
    expect(repeated({ had: ['lesson/a'], again: [] })).toEqual(['lesson:c', 'lesson:a']);
    expect(repeated({ had: ['lesson/c'], again: ['lesson/a'] })).toEqual(['lesson:a', 'lesson:c']);
  });

  it('moves on once a question is answered, and starts over after the last one', () => {
    expect(repeated({ had: ['lesson/c', 'lesson/a'], again: [] })).toEqual([
      'lesson:c',
      'lesson:a',
    ]);
  });

  it('keeps to the time', () => {
    expect(repeated({ had: [], again: [] }, 3)).toEqual(['lesson:a']);
    const long = planFor({ ...firstChoice, days: 14, minutesPerDay: 120 });
    expect(questionsToRepeat(long, { had: [], again: [] }, 120)).toHaveLength(20);
  });
});

describe('practiceLeft', () => {
  const practice = (id: PlanPage['id']): PlanPage => ({ ...page(id), activity: 'practice' });
  const started = day(practice('problem:a')).map((task) => ({ ...task, isFinished: false }));
  const solving = {
    ...plan,
    studyDays: [
      [...day(page('lesson:a')), ...started],
      day(practice('problem:a'), practice('level:b'), practice('level:c'), practice('level:d')),
    ],
  };

  it('is the first three that aren’t done, each once', () => {
    const left = (...done: string[]) => practiceLeft(solving, finished(done)).map(({ id }) => id);
    expect(left()).toEqual(['problem:a', 'level:b', 'level:c']);
    expect(left('problem:a', 'level:c')).toEqual(['level:b', 'level:d']);
  });
});

describe('gapsFor', () => {
  it('says what the site doesn’t have', () => {
    expect(gapsFor('react')).toEqual([]);
    expect(gapsFor('angular')).toEqual([expect.stringMatching(/no bugs in Angular/)]);
    expect(gapsFor('typescript')).toEqual([]);
    expect(gapsFor('java')).toEqual([expect.stringMatching(/also have a solution in Java/)]);
    expect(gapsFor('python')).toHaveLength(2);
  });
});

it('gives a System design interview the time it takes', () => {
  expect([rateLimiter, newsFeed, chatApp].map(minutesOf)).toEqual(Array(3).fill(interviewMinutes));
});
