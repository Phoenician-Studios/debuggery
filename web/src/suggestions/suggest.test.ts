import { beforeEach, describe, expect, it } from 'vitest';
import { incidentHref, interviewPlanHref, levelHref, progressHref } from '../addresses/hrefs.ts';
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
