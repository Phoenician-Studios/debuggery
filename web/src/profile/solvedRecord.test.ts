import { describe, expect, it } from 'vitest';
import { blueprints } from '../blueprints/catalog.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { incidents } from '../incidents/catalog.ts';
import { problems } from '../problems/catalog.ts';
import { saveDraft, saveSolved } from '../problems/notebook.ts';
import { reviews } from '../reviews/catalog.ts';
import { required } from '../test/required.ts';
import { solvedRecordOf } from './solvedRecord.ts';

const countsIn = (store: Parameters<typeof solvedRecordOf>[0]) =>
  solvedRecordOf(store).map(({ title, done, total }) => [title, done, total]);

describe('solvedRecordOf', () => {
  it('counts nothing as solved for somebody new', () => {
    expect(countsIn(inMemoryStore())).toEqual([
      ['Bug Hunt', 0, levels.length],
      ['Incidents', 0, incidents.length],
      ['Code review', 0, reviews.length],
      ['Problems', 0, problems.length],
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

    expect(solvedRecordOf(store).map(({ done }) => done)).toEqual([1, 0, 1, 1]);
    const [bugs] = solvedRecordOf(store);
    expect(bugs?.shares.map(({ name, done }) => [name, done])).toEqual([
      ['Easy', 0],
      ['Medium', 0],
      ['Hard', 1],
    ]);
  });

  it('leaves out what is only started, only in this browser or no longer on the site', () => {
    const store = inMemoryStore();
    saveDraft(store, required(problems[0], 'a problem').id, '// half done');
    saveSolvedBlueprint(store, required(blueprints[0], 'a lab').id);
    persistBestScores(store, { 'long-gone': 100 });
    expect(solvedRecordOf(store).every(({ done }) => done === 0)).toBe(true);
  });
});
