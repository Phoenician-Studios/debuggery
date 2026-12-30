import { describe, expect, it } from 'vitest';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { incidents } from '../catalog/incidents.ts';
import { lessons } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { inMemoryStore } from '../storage/store.ts';
import { required } from '../test/required.ts';
import { finishedRecordOf } from './finishedRecord.ts';

const countsIn = (store: Parameters<typeof finishedRecordOf>[0]) =>
  finishedRecordOf(store).map(({ title, done, total }) => [title, done, total]);

describe('finishedRecordOf', () => {
  it('counts nothing as solved for somebody new', () => {
    expect(countsIn(inMemoryStore())).toEqual([
      ['Bug Hunt', 0, levels.length],
      ['Incidents', 0, incidents.length],
      ['Code review', 0, reviews.length],
      ['Problems', 0, problems.length],
      ['Labs', 0, blueprints.length],
      ['Lessons', 0, lessons.length],
    ]);
  });

  it('counts each kind on its own, and by difficulty', () => {
    const store = inMemoryStore();
    const hard = required(
      levels.find(({ difficulty }) => difficulty === 'hard'),
      'a hard Level',
    );
    persistBestScores(store, { [hard.id]: 0, [required(reviews[0], 'a review').id]: 80 });
    saveSolved(store, required(problems[0], 'a problem').id);

    expect(finishedRecordOf(store).map(({ done }) => done)).toEqual([1, 0, 1, 1, 0, 0]);
    const [bugs] = finishedRecordOf(store);
    expect(bugs?.shares.map(({ name, done }) => [name, done])).toEqual([
      ['Easy', 0],
      ['Medium', 0],
      ['Hard', 1],
    ]);
  });

  it('counts labs and lessons, and says that no account keeps them', () => {
    const store = inMemoryStore();
    saveSolvedBlueprint(store, required(blueprints[0], 'a lab').id);
    markRead(store, required(lessons[0], 'a lesson').id, true);
    const inBrowser = finishedRecordOf(store).filter(({ isInAccount }) => !isInAccount);
    expect(inBrowser.map(({ title, done }) => [title, done])).toEqual([
      ['Labs', 1],
      ['Lessons', 1],
    ]);
  });

  it('leaves out what is only started or no longer on the site', () => {
    const store = inMemoryStore();
    saveDraft(store, required(problems[0], 'a problem').id, '// half done');
    persistBestScores(store, { 'long-gone': 100 });
    expect(finishedRecordOf(store).every(({ done }) => done === 0)).toBe(true);
  });
});
