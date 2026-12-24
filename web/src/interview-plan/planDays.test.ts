import { describe, expect, it } from 'vitest';
import { minutesOfDay, planDays, type PlanItem, type StudyDay } from './planDays.ts';

const read = (id: string, minutes: number): PlanItem => ({ id, activity: 'read', minutes });
const practice = (id: string, minutes: number): PlanItem => ({ id, activity: 'practice', minutes });

/** As in "a 20, b 10+", where the plus means that there's more of it the next day. */
const asText = (days: readonly StudyDay<PlanItem>[]) =>
  days.map((day) =>
    day.map(({ item, minutes, isFinished }) => `${item.id} ${minutes}${isFinished ? '' : '+'}`),
  );

describe('planDays', () => {
  it('fills each day in the order of the list', () => {
    const items = [read('a', 10), practice('b', 20), read('c', 25)];
    const days = planDays(items, { days: 3, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 10', 'b 20'], ['c 25']]);
  });

  it('leaves time to answer the question of a page', () => {
    const items = [{ ...read('a', 10), questionId: 'lesson/a' }, read('b', 20)];
    const days = planDays(items, { days: 2, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 10'], ['b 20']]);
    expect(days.map(minutesOfDay)).toEqual([13, 20]);
  });

  it('keeps reading in one piece, and practice goes on the next day', () => {
    const items = [read('a', 15), practice('b', 25), read('c', 12), read('d', 10)];
    const days = planDays(items, { days: 3, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 15', 'b 15+'], ['b 10', 'c 12'], ['d 10']]);
    expect(days[1]?.[0]).toMatchObject({ isContinued: true, isFinished: true });
  });

  it('gives something longer than a day as many days as it needs', () => {
    const days = planDays([practice('a', 70)], { days: 3, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 30+'], ['a 30+'], ['a 10']]);
  });

  it('never leaves a rest of a minute or two', () => {
    const days = planDays([read('a', 16), practice('b', 15)], { days: 2, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 16', 'b 10+'], ['b 5']]);
  });

  it('waits for the next day when there’s hardly time to start', () => {
    const days = planDays([read('a', 25), practice('b', 25)], { days: 2, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 25'], ['b 25']]);
  });

  it('skips practice on the last day that can’t be finished, but no reading', () => {
    const items = [read('a', 10), practice('b', 25), practice('c', 5), read('d', 20), read('e', 5)];
    const days = planDays(items, { days: 1, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 10', 'c 5']]);
  });

  it('starts nothing that the days left are too short for', () => {
    const items = [read('a', 20), practice('b', 45), practice('c', 10)];
    const days = planDays(items, { days: 2, minutesPerDay: 30 });
    expect(asText(days)).toEqual([['a 20'], ['c 10']]);
  });

  it('gives no days for an empty list, or for reading that never fits', () => {
    expect(planDays([], { days: 3, minutesPerDay: 30 })).toEqual([]);
    expect(planDays([read('a', 40)], { days: 3, minutesPerDay: 30 })).toEqual([]);
  });
});
