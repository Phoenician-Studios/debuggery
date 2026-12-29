import { expect, it } from 'vitest';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { lessons } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';
import { reviews } from '../catalog/reviews.ts';
import { skillOf, type SkillId } from '../concepts/skills.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { required } from '../test/required.ts';
import { countSkills, isStarted, skillProgressOf, type SkillProgress } from './skillProgress.ts';

const link = { title: 'Find a bug', href: '/#/bugs' };
const toSolve = (skill: SkillId, isDone = false) => ({ skill, isDone, link });
const toRead = (skill: SkillId, isDone = false) => ({ skill, isDone });
const find = (all: readonly SkillProgress[], id: SkillId) =>
  required(
    all.find((skill) => skill.id === id),
    id,
  );

it('counts practice and reading apart', () => {
  const all = countSkills(
    [toSolve('databases', true), toSolve('databases'), toSolve('security')],
    [toRead('databases', true), toRead('databases', true), toRead('databases')],
  );
  expect(find(all, 'databases')).toMatchObject({
    practice: { done: 1, total: 2 },
    reading: { done: 2, total: 3 },
  });
  expect(all.filter(isStarted).map(({ id }) => id)).toEqual(['databases']);
});

it('suggests practice only for what was read and never practiced', () => {
  const read = [toRead('databases', true)];
  const suggested = (practice: ReturnType<typeof toSolve>[], reading = read) =>
    find(countSkills(practice, reading), 'databases').suggestion;
  expect(suggested([toSolve('databases')])).toBe(link);
  expect(suggested([toSolve('databases', true), toSolve('databases')])).toBeUndefined();
  expect(suggested([toSolve('databases')], [toRead('databases')])).toBeUndefined();
  expect(suggested([])).toBeUndefined();
});

it('leaves out Frontend and Debugging', () => {
  const ids = countSkills([], []).map(({ id }) => id);
  expect(ids).not.toContain('frontend');
  expect(ids).not.toContain('debugging');
});

it('reads what this browser has solved and read, and doesn’t say which bug fits', () => {
  const store = inMemoryStore();
  const lesson = required(
    lessons.find((each) => skillOf(each) === 'databases'),
    'a lesson on databases',
  );
  markRead(store, lesson.id, true);
  const databases = find(skillProgressOf(store), 'databases');
  expect(databases.reading.done).toBe(1);
  expect(databases.suggestion).toEqual({
    title: 'Find a bug',
    href: '/#/bugs?skill=databases&progress=unsolved',
  });

  const level = required(
    levels.find((each) => skillOf(each) === 'databases'),
    'a Level on databases',
  );
  persistBestScores(store, { [level.id]: 0 });
  expect(find(skillProgressOf(store), 'databases')).toMatchObject({
    practice: { done: 1 },
    suggestion: undefined,
  });
});

it('counts a code review as practice, once it was sent', () => {
  const review = required(
    reviews.find((each) => skillOf(each)),
    'a code review with a skill',
  );
  const skill = required(skillOf(review), 'its skill');
  const practiced = (scores: Record<string, number>) => {
    const store = inMemoryStore();
    persistBestScores(store, scores);
    return find(skillProgressOf(store), skill).practice.done;
  };
  expect(practiced({})).toBe(0);
  expect(practiced({ [review.id]: 40 })).toBe(1);
});
