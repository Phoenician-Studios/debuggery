import { expect, it } from 'vitest';
import { searchedSubjects } from '../learn/categories.ts';
import { questions, subjects } from './questions.ts';

it('has every subject with questions, in the order of the Learn page', () => {
  const withQuestions = new Set<string>(questions.map(({ subject }) => subject));
  expect(subjects).toEqual(
    searchedSubjects.map(({ id }) => id).filter((id) => withQuestions.has(id)),
  );
});
