// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { interviews } from '../interviews/catalog.ts';
import {
  interviewPlanHref,
  learnHref,
  problemsHref,
  questionHref,
} from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { questions } from './catalog.ts';
import InterviewPracticeSection from './InterviewPracticeSection.tsx';
import { questionId } from './question.ts';
import { loadMarks, saveChosenSubjects, saveMarks } from './selfMarks.ts';

const inPython = questions.filter(({ subject }) => subject === 'python');
const question = required(inPython.at(0), 'a question about Python');
const id = questionId(question);

let store: KeyValueStore;
beforeAll(() => (window.scrollTo = vi.fn()));
beforeEach(() => (store = inMemoryStore()));
afterEach(cleanup);

const open = (openId?: string) =>
  render(<InterviewPracticeSection store={store} {...(openId && { questionId: openId })} />);

const link = (name: RegExp | string) => screen.getByRole('link', { name });

describe('the start of interview practice', () => {
  it('offers every question, the problems, the code reviews and the design interviews', async () => {
    const { container } = open();
    expect(screen.getByRole('checkbox', { name: 'All subjects' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent(`${questions.length} questions.`);
    expect(link('← Learn')).toHaveAttribute('href', learnHref);
    expect(link(/^Go to the problems/)).toHaveAttribute('href', problemsHref);
    expect(link(/^Go to the code reviews/)).toHaveAttribute('href', reviewsHref);
    for (const { title } of interviews) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    await expectNoAxeViolations(container);
  });

  it('leads to the interview plan, and says what it’s for once there is one', () => {
    open();
    expect(link(/^Make a plan/)).toHaveAttribute('href', interviewPlanHref);
    cleanup();
    saveChoice(store, firstChoice);
    open();
    expect(screen.getByText(/^Backend with Java and Spring, 7 days/)).toBeInTheDocument();
    expect(link(/^Open your plan/)).toHaveAttribute('href', interviewPlanHref);
  });

  it('keeps to the chosen subjects, also next time', async () => {
    open();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Python' }));
    expect(screen.getByRole('checkbox', { name: 'All subjects' })).not.toBeChecked();
    expect(link(/^Start with a question/)).toHaveAttribute('href', questionHref(id));
    cleanup();
    open();
    expect(screen.getByRole('checkbox', { name: 'Python' })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'All subjects' }));
    expect(screen.getByRole('checkbox', { name: 'Python' })).not.toBeChecked();
  });

  it('starts with the question marked for later', () => {
    saveMarks(store, { had: [], again: [id] });
    open();
    expect(screen.getByRole('status')).toHaveTextContent('starting with the one you marked');
    expect(link(/^Start with a question/)).toHaveAttribute('href', questionHref(id));
  });
});

describe('a question', () => {
  it('leads back to the plan it was opened from', async () => {
    render(<InterviewPracticeSection store={store} questionId={id} isInPlan />);
    expect(link('← Interview plan')).toHaveAttribute('href', interviewPlanHref);
    await userEvent.click(screen.getByRole('button', { name: 'Show the points' }));
    expect(link('Ask me again later')).toHaveAttribute('href', interviewPlanHref);
    await userEvent.click(link('Ask me again later'));
    expect(loadMarks(store).again).toEqual([id]);
  });

  it('keeps the points closed until they’re asked for, then takes a mark', async () => {
    const { container } = open(id);
    expect(screen.queryByText('What a good answer covers')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Yes, most of them' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByRole('button', { name: 'Show the points' }));
    expect(screen.getByRole('heading', { name: 'What a good answer covers' })).toHaveFocus();
    expect(screen.getAllByRole('listitem')).toHaveLength(question.points.length);
    expect(link(question.title)).toHaveAttribute('href', question.href);
    await expectNoAxeViolations(container);

    await userEvent.click(link('Ask me again later'));
    expect(loadMarks(store).again).toEqual([id]);
  });

  it('leaves no mark when it’s skipped', async () => {
    open(id);
    await userEvent.click(link('Skip'));
    expect(loadMarks(store)).toEqual({ had: [], again: [] });
  });

  it('goes back to the start after the last one, which says so', async () => {
    saveChosenSubjects(store, ['python']);
    const { rerender } = open(id);
    for (const asked of inPython) {
      rerender(<InterviewPracticeSection store={store} questionId={questionId(asked)} />);
      await userEvent.click(screen.getByRole('button', { name: 'Show the points' }));
      if (asked === inPython.at(-1))
        expect(link('Yes, most of them')).toHaveAttribute('href', '/#/interviews');
      await userEvent.click(link('Yes, most of them'));
    }
    rerender(<InterviewPracticeSection store={store} />);
    expect(screen.getByRole('status')).toHaveTextContent('That was the last one.');
    expect(link(/^Go through them again/)).toHaveAttribute('href', questionHref(id));
    await userEvent.click(link(/^Go through them again/));
    expect(screen.getByRole('status')).not.toHaveTextContent('That was the last one.');
  });

  it('says so when the address has no question', async () => {
    const { container } = open('lesson/no-such-lesson');
    expect(screen.getByText(/There’s no question at this address/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
