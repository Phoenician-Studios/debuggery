import { beforeEach, describe, expect, it } from 'vitest';
import {
  incidentHref,
  interviewPlanHref,
  lessonHref,
  levelHref,
  pathHref,
  progressHref,
} from '../addresses/hrefs.ts';
import { levels } from '../catalog/levels.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { persistBestScores, practicedScore } from '../best-scores/bestScores.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { incidents } from '../catalog/incidents.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { planFor } from '../interview-plan/plan.ts';
import { lessons } from '../catalog/lessons.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { problems } from '../catalog/problems.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { reviews } from '../catalog/reviews.ts';
import { required } from '../test/required.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { findPath } from '../paths/paths.ts';
import { suggest } from './suggest.ts';

const inList = { label: 'Next: something', href: '/#/something' };

let store: ClearableStore;
beforeEach(() => {
  store = inMemoryStore();
});

const solve = (...lists: readonly (readonly { id: string }[])[]) =>
  persistBestScores(store, Object.fromEntries(lists.flat().map(({ id }) => [id, practicedScore])));

describe('without an interview plan', () => {
  it('is the next one in the list', () => {
    expect(suggest(store, 'incident:charged-twice', inList)).toEqual(inList);
  });

  it('is the first thing left elsewhere after the last one', () => {
    solve(levels);
    const first = required(incidents[0], 'an incident');
    expect(suggest(store, 'level:pagination-gap', undefined)).toEqual({
      label: `Next in Incidents: ${first.title}`,
      href: incidentHref(first.id),
    });
  });

  it('is something half done before anything new', () => {
    const problem = required(problems[3], 'a problem');
    saveDraft(store, problem.id, 'code');
    expect(suggest(store, 'level:pagination-gap', undefined).label).toBe(
      `Go on with ${problem.title}`,
    );
    expect(suggest(store, `problem:${problem.id}`, undefined).label).toMatch(/^Next in Bug Hunt: /);
  });

  it('isn’t a bug that the lesson just read explains', () => {
    const [bug, lessonId] = required(
      levels.flatMap((level) => level.lessons.map((lesson) => [level, lesson] as const))[0],
      'a bug with a lesson',
    );
    solve(levels.filter(({ id }) => id !== bug.id));
    expect(suggest(store, 'incident:charged-twice', undefined).href).toBe(levelHref(bug.id));
    expect(suggest(store, `lesson:${lessonId}`, undefined).label).toMatch(/^Next in Incidents: /);
  });

  it('is Progress once there’s nothing left', () => {
    solve(levels, incidents, reviews);
    for (const { id } of problems) saveSolved(store, id);
    for (const { id } of blueprints) saveSolvedBlueprint(store, id);
    expect(suggest(store, 'level:pagination-gap', undefined).label).toMatch(/^Next in Lessons: /);
    for (const { id } of lessons) markRead(store, id, true);
    expect(suggest(store, 'level:pagination-gap', undefined).href).toBe(progressHref);
  });
});

describe('with an interview plan', () => {
  const pages = planFor(firstChoice)
    .studyDays.flat()
    .filter(({ isFinished }) => isFinished)
    .map(({ item }) => item);
  const explains = (lessonId: string, levelId: string) =>
    levels.some(
      ({ id, lessons: behind }) =>
        `level:${id}` === levelId && behind.some((lesson) => `lesson:${lesson}` === lessonId),
    );

  beforeEach(() => saveChoice(store, firstChoice));

  it('goes on with the plan, on a page the plan has', () => {
    const index = pages.findIndex(({ id }, at) => !explains(id, pages[at + 1]?.id ?? ''));
    const [current, next] = [pages[index], pages[index + 1]].map((page) =>
      required(page, 'a page'),
    );
    expect(suggest(store, required(current, 'a page').id, inList)).toEqual({
      label: `Next in your plan: ${next?.title}`,
      href: next?.href,
    });
  });

  it('leads back to the plan when the next bug comes from the lesson just read', () => {
    const lesson = required(
      pages.find(({ id }, at) => explains(id, pages[at + 1]?.id ?? '')),
      'a lesson with its bug right after it',
    );
    expect(suggest(store, lesson.id, inList).href).toBe(interviewPlanHref);
  });

  it('leaves other pages alone', () => {
    const other = required(
      incidents.find(({ id }) => !pages.some((page) => page.id === `incident:${id}`)),
      'an incident outside the plan',
    );
    expect(suggest(store, `incident:${other.id}`, inList)).toEqual(inList);
  });
});

describe('on a Path', () => {
  const wholePath = { label: 'See the whole path: On call', href: pathHref('on-call') };
  const backToPath = { label: 'Back to your path: On call', href: pathHref('on-call') };

  beforeEach(() => saveCurrentPath(store, 'on-call'));

  it('goes on with the Path, and says where to see all of it', () => {
    expect(suggest(store, 'lesson:debug-reproduce', inList)).toEqual({
      label: 'Next on your path: Logging and breakpoints',
      href: lessonHref('debug-look-inside'),
      whole: wholePath,
    });
    expect(suggest(store, 'lesson:debug-look-inside', inList)).toEqual({
      label: 'Next on your path: Half the vegetable boxes never got packed',
      href: incidentHref('missing-boxes'),
      whole: wholePath,
    });
  });

  it('skips what’s done', () => {
    markRead(store, 'debug-look-inside', true);
    solve([{ id: 'missing-boxes' }]);
    const { href } = suggest(store, 'lesson:debug-reproduce', inList);
    expect(href).toBe(lessonHref('debug-narrow-down'));
  });

  it('leads back to the Path after a Lesson when what’s next to solve was further on', () => {
    // Only the order of the Path makes sure that a Lesson doesn’t explain what follows it.
    markRead(store, 'debug-look-inside', true);
    expect(suggest(store, 'lesson:debug-reproduce', inList)).toEqual(backToPath);
  });

  it('leads back to the Path once the rest is done', () => {
    const { pages } = required(findPath('on-call'), 'the Path');
    solve(incidents);
    for (const page of pages) markRead(store, page.replace('lesson:', ''), true);
    expect(suggest(store, 'incident:frozen-bookings', inList)).toEqual(backToPath);
  });

  it('leaves pages alone that aren’t on it', () => {
    expect(suggest(store, 'lesson:debug-read-errors', inList)).toEqual(inList);
  });

  it('comes before an interview plan', () => {
    saveChoice(store, firstChoice);
    expect(suggest(store, 'lesson:debug-reproduce', inList).whole).toEqual(wholePath);
  });

  it('is ignored once the site doesn’t have it anymore', () => {
    saveCurrentPath(store, 'long-gone');
    expect(suggest(store, 'lesson:debug-reproduce', inList)).toEqual(inList);
  });
});
