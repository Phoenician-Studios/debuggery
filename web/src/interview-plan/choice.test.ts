import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { choiceAsText, firstChoice, loadChoice, saveChoice, withJob } from './choice.ts';

describe('the choice', () => {
  it('reads as a sentence', () => {
    expect(choiceAsText(firstChoice)).toBe(
      'Backend with Java and Spring, 7 days, about 1 hour a day',
    );
    expect(choiceAsText({ job: 'frontend', stack: 'react', days: 1, minutesPerDay: 30 })).toBe(
      'Frontend with React, 1 day, about 30 minutes a day',
    );
    expect(choiceAsText({ ...firstChoice, minutesPerDay: 120 })).toMatch(/about 2 hours a day$/);
  });

  it('keeps the stack for a job that has it, and takes the first one otherwise', () => {
    expect(withJob(firstChoice, 'fullStack')).toEqual({ ...firstChoice, job: 'fullStack' });
    expect(withJob(firstChoice, 'frontend')).toMatchObject({ job: 'frontend', stack: 'react' });
  });
});

describe('the saved choice', () => {
  it('comes back, until it’s taken away', () => {
    const store = inMemoryStore();
    expect(loadChoice(store)).toBeNull();
    saveChoice(store, firstChoice);
    expect(loadChoice(store)).toEqual(firstChoice);
    saveChoice(store, null);
    expect(loadChoice(store)).toBeNull();
  });

  it.each([
    ['broken text', '{'],
    ['another number of days', JSON.stringify({ ...firstChoice, days: 500 })],
    ['a stack the job doesn’t have', JSON.stringify({ ...firstChoice, stack: 'angular' })],
  ])('counts %s as no plan', (_name, saved) => {
    expect(loadChoice({ getItem: () => saved, setItem: () => undefined })).toBeNull();
  });

  it('puts up with a full storage', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => saveChoice(full, firstChoice)).not.toThrow();
  });
});
