import { describe, expect, it } from 'vitest';
import {
  questionId,
  type PracticeQuestion,
  type QuestionSubject,
} from '../catalog/practiceQuestion.ts';
import { inPracticeOrder, nextQuestion, questionsAbout } from './practiceOrder.ts';

const ask = (subject: QuestionSubject, pageId: string): PracticeQuestion => ({
  source: 'lesson',
  pageId,
  title: pageId,
  href: `/lessons/${pageId}`,
  subject,
  question: `What is ${pageId}?`,
  points: ['A point.'],
});

const questions = [
  ask('java', 'java-1'),
  ask('java', 'java-2'),
  ask('java', 'java-3'),
  ask('react', 'react-1'),
  ask('react', 'react-2'),
];
const noMarks = { had: [], again: [] };
const ids = (list: readonly PracticeQuestion[]) => list.map(({ pageId }) => pageId);

describe('questionsAbout', () => {
  it('gives every question while no subject is chosen', () => {
    expect(questionsAbout(questions, [])).toEqual(questions);
  });

  it('keeps to the chosen subjects', () => {
    expect(ids(questionsAbout(questions, ['react']))).toEqual(['react-1', 'react-2']);
  });
});

describe('inPracticeOrder', () => {
  it('changes subject each time while the questions are new', () => {
    const order = ['java-1', 'react-1', 'java-2', 'react-2', 'java-3'];
    expect(ids(inPracticeOrder(questions, noMarks))).toEqual(order);
  });

  it('starts with the ones to go over again and ends with the ones that went well', () => {
    const marks = {
      again: ['lesson/react-2', 'lesson/java-3'],
      had: ['lesson/react-1', 'lesson/java-1'],
    };
    const order = ['react-2', 'java-3', 'java-2', 'react-1', 'java-1'];
    expect(ids(inPracticeOrder(questions, marks))).toEqual(order);
  });

  it('passes over marks for questions that are gone', () => {
    const marks = { again: ['lesson/deleted'], had: [] };
    expect(inPracticeOrder(questions, marks)).toHaveLength(questions.length);
  });
});

describe('nextQuestion', () => {
  it('doesn’t repeat what was asked in this round, whatever its mark', () => {
    const marks = { again: ['lesson/java-1'], had: [] };
    expect(nextQuestion(questions, marks, ['lesson/java-1'])?.pageId).toBe('java-2');
  });

  it('is undefined once everything was asked', () => {
    expect(nextQuestion(questions, noMarks, questions.map(questionId))).toBeUndefined();
    expect(nextQuestion([], noMarks, [])).toBeUndefined();
  });
});
