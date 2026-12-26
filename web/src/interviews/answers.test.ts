import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import {
  answer,
  finishedInterviewIds,
  forgetInterviews,
  isFinished,
  isStarted,
  loadAnswers,
  missedPoints,
  nextStep,
  noAnswers,
  saveAnswers,
  startedInterviewIds,
  toPractice,
  type AnswerAction,
} from './answers.ts';
import { answersAsText } from './answersAsText.ts';
import { stepNumbers } from './interview.ts';
import { newsFeed } from './news-feed/newsFeed.ts';

const after = (...actions: AnswerAction[]) => actions.reduce(answer, noAnswers);
const compareAll = stepNumbers.map((step): AnswerAction => ({ type: 'compare', step }));

describe('answering an interview', () => {
  it('has started once something is written or compared', () => {
    expect(isStarted(noAnswers)).toBe(false);
    expect(isStarted(after({ type: 'write', step: 1, text: '  ' }))).toBe(false);
    expect(isStarted(after({ type: 'write', step: 1, text: 'Posts' }))).toBe(true);
    expect(isStarted(after({ type: 'compare', step: 1 }))).toBe(true);
  });

  it('goes on at the first step that was not compared', () => {
    expect(nextStep(noAnswers)).toBe(1);
    expect(nextStep(after({ type: 'compare', step: 1 }, { type: 'compare', step: 3 }))).toBe(2);
    expect(nextStep(after(...compareAll))).toBeNull();
    expect(isFinished(after(...compareAll))).toBe(true);
    expect(isFinished(after(...compareAll.slice(1)))).toBe(false);
  });

  it('lists the points that were not ticked, in the order of the steps', () => {
    const everyPoint = stepNumbers.flatMap((step) => newsFeed.steps[step].points);
    expect(missedPoints(newsFeed, noAnswers)).toEqual(everyPoint);
    const ticked = after(
      { type: 'tick', point: 'functional', isHad: true },
      { type: 'tick', point: 'cursor', isHad: true },
      { type: 'tick', point: 'cursor', isHad: false },
    );
    expect(missedPoints(newsFeed, ticked)).toEqual(everyPoint.slice(1));
  });

  it('gathers the missed points by the page that explains them', () => {
    const topics = toPractice(newsFeed, after({ type: 'tick', point: 'functional', isHad: true }));
    const names = topics.map(({ practice }) => practice.name);
    expect(new Set(names).size).toBe(names.length);
    const fiveSteps = topics.find(({ points }) => points.some(({ id }) => id === 'left-out'));
    expect(fiveSteps?.points.map(({ id }) => id)).toEqual(['left-out', 'calls']);
    const sizes = topics.map(({ points }) => points.length);
    expect(sizes).toEqual(sizes.toSorted((a, b) => b - a));
    expect(topics.flatMap(({ points }) => points)).toHaveLength(
      missedPoints(newsFeed, noAnswers).length - 1,
    );
  });

  it('forgets everything when it starts again', () => {
    const answers = after({ type: 'write', step: 2, text: 'A lot' }, ...compareAll);
    expect(answer(answers, { type: 'start again' })).toEqual(noAnswers);
  });
});

describe('saved answers', () => {
  const answers = after(
    { type: 'write', step: 2, text: '3,000 a second' },
    { type: 'compare', step: 2 },
    { type: 'tick', point: 'reads', isHad: true },
  );

  it('survive a reload, until the player starts over', () => {
    const store = inMemoryStore();
    saveAnswers(store, newsFeed.id, answers);
    expect(loadAnswers(store, newsFeed.id)).toEqual(answers);
    expect(startedInterviewIds(store)).toEqual([newsFeed.id]);
    expect(finishedInterviewIds(store)).toEqual([]);
    saveAnswers(store, newsFeed.id, after(...compareAll));
    expect(finishedInterviewIds(store)).toEqual([newsFeed.id]);
    forgetInterviews(store);
    expect(finishedInterviewIds(store)).toEqual([]);
    expect(startedInterviewIds(store)).toEqual([]);
  });

  it.each(['not json', '{"texts":[]}', '{"texts":{},"compared":[6],"had":[]}'])(
    'count as none when they are %s',
    (saved) => {
      const store = inMemoryStore();
      store.setItem(`debuggery.interviews.${newsFeed.id}`, saved);
      expect(loadAnswers(store, newsFeed.id)).toEqual(noAnswers);
    },
  );
});

describe('answers as text', () => {
  it('has only the steps with something in them', () => {
    const answers = after(
      { type: 'write', step: 2, text: ' 3,000 a second\n' },
      { type: 'write', step: 4, text: '   ' },
    );
    expect(answersAsText(newsFeed, answers)).toBe(
      'Design a news feed\n\n2. Rough numbers\n3,000 a second',
    );
    expect(answersAsText(newsFeed, noAnswers)).toBe('');
  });
});
