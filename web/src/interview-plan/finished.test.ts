import { expect, it } from 'vitest';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import type { ItemId } from '../catalog/itemId.ts';
import { saveMarks } from '../explain-it/selfMarks.ts';
import { saveAnswers } from '../interviews/answers.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { saveSolved } from '../problem-notebook/notebook.ts';
import { inMemoryStore } from '../storage/store.ts';
import { finishedIn } from './finished.ts';

it('reads what’s done from where each kind of page keeps it', () => {
  const store = inMemoryStore();
  const ids: ItemId[] = [
    'lesson:closures',
    'topic:hash-map',
    'topic:stack',
    'level:pagination-gap',
    'incident:slow-today',
    'review:split-a-bill',
    'problem:connect-once',
    'lab:ticket-sale',
    'interview:chat-app',
  ];
  const done = () => ids.filter((id) => finishedIn(store).isDone({ id }));
  expect(done()).toEqual([]);

  markRead(store, 'closures', true);
  saveMarks(store, { had: ['topic/hash-map'], again: ['topic/stack'] });
  // A star lit in practice scores nothing, and still counts.
  persistBestScores(store, { 'pagination-gap': 0, 'slow-today': 80, 'split-a-bill': 60 });
  saveSolved(store, 'connect-once');
  saveSolvedBlueprint(store, 'ticket-sale');
  saveAnswers(store, 'chat-app', { texts: {}, compared: [1, 2, 3, 4], had: [] });
  expect(done()).toEqual(ids.slice(0, -1));

  saveAnswers(store, 'chat-app', { texts: {}, compared: [1, 2, 3, 4, 5], had: [] });
  expect(done()).toEqual(ids);
});
