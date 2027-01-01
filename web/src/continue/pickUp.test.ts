import { expect, it } from 'vitest';
import { incidentHref, interviewHref, interviewPlanHref, levelHref } from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { incidents } from '../catalog/incidents.ts';
import { interviews } from '../catalog/interviews.ts';
import { lessons, lessonsIn } from '../catalog/lessons.ts';
import { firstLevelId, levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';
import { choiceAsText, firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { inMemoryStore } from '../storage/store.ts';
import { required } from '../test/required.ts';
import { isToSolve, pickUpsFor } from './pickUp.ts';

const incident = required(incidents[0], 'an incident');
const problem = required(problems[2], 'a problem');

it('goes back to a bug that was opened and not solved', () => {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  expect(pickUpsFor(store)).toEqual([
    {
      reason: 'left off',
      section: 'Bug Hunt',
      icon: 'bug-hunt',
      title: levels.find(({ id }) => id === firstLevelId)?.title,
      href: levelHref(firstLevelId),
    },
  ]);
});

it('goes on with the next one in the same section once the last is done', () => {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'incident', id: incident.id });
  persistBestScores(store, { [incident.id]: 70 });
  expect(pickUpsFor(store)).toMatchObject([
    { reason: 'next', section: 'Incidents', href: incidentHref(incidents[1]?.id ?? '') },
  ]);
});

it('goes back to a System design interview', () => {
  const store = inMemoryStore();
  const { id } = required(interviews[1], 'an interview');
  saveLastOpened(store, { kind: 'interview', id });
  expect(pickUpsFor(store)).toMatchObject([
    { reason: 'left off', section: 'Interview practice', href: interviewHref(id) },
  ]);
});

it('finds something half done when the last page is unknown or gone', () => {
  const store = inMemoryStore();
  saveDraft(store, problem.id, 'const a = 1;');
  const halfDone = [{ reason: 'left off', section: 'Problems', title: problem.title }];
  expect(pickUpsFor(store)).toMatchObject(halfDone);
  saveLastOpened(store, { kind: 'level', id: 'long-gone' });
  expect(pickUpsFor(store)).toMatchObject(halfDone);
});

it('goes on reading for somebody who only reads', () => {
  const store = inMemoryStore();
  const [first, second] = lessonsIn('java');
  markRead(store, required(first, 'a lesson').id, true);
  expect(pickUpsFor(store)).toMatchObject([
    { reason: 'next', section: 'Lessons', title: second?.title },
  ]);
  persistBestScores(store, { [firstLevelId]: 0 });
  expect(pickUpsFor(store)).toMatchObject([{ reason: 'next', section: 'Bug Hunt' }]);
});

it('puts an interview plan first', () => {
  const store = inMemoryStore();
  saveChoice(store, firstChoice);
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  expect(pickUpsFor(store)).toMatchObject([
    { reason: 'plan', title: choiceAsText(firstChoice), href: interviewPlanHref },
    { reason: 'left off', href: levelHref(firstLevelId) },
  ]);
});

it('has nothing left once everything is done', () => {
  const store = inMemoryStore();
  const scored = [...levels, ...incidents, ...reviews].map(({ id }) => [id, 100]);
  persistBestScores(store, Object.fromEntries(scored));
  problems.forEach(({ id }) => saveSolved(store, id));
  blueprints.forEach(({ id }) => saveSolvedBlueprint(store, id));
  lessons.forEach(({ id }) => markRead(store, id, true));
  expect(pickUpsFor(store)).toEqual([]);
});

it('knows what’s there to solve, which can take an account', () => {
  const pickUpAfter = (kind: 'lab' | 'level' | 'lesson' | 'interview', id: string) => {
    const store = inMemoryStore();
    saveLastOpened(store, { kind, id });
    return required(pickUpsFor(store)[0], 'something to go on with');
  };
  expect(isToSolve(pickUpAfter('level', firstLevelId))).toBe(true);
  expect(isToSolve(pickUpAfter('lab', required(blueprints[0], 'a lab').id))).toBe(true);
  expect(isToSolve(pickUpAfter('lesson', required(lessons[0], 'a lesson').id))).toBe(false);
  expect(isToSolve(pickUpAfter('interview', required(interviews[0], 'an interview').id))).toBe(
    false,
  );

  const withPlan = inMemoryStore();
  saveChoice(withPlan, firstChoice);
  expect(isToSolve(required(pickUpsFor(withPlan)[0], 'the plan'))).toBe(false);
});
