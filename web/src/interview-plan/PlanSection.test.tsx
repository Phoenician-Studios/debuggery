// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { loadMarks, saveMarks } from '../explain-it/selfMarks.ts';
import { loadRead, markRead } from '../lesson-links/readLessons.ts';
import { lessonHref, planQuestionHref } from '../addresses/hrefs.ts';
import { loadCurrentPath, saveCurrentPath } from '../paths/currentPath.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { firstChoice, loadChoice, saveChoice, type PlanChoice } from './choice.ts';
import PlanSection from './PlanSection.tsx';
import { prioritiesFor } from './priorities.ts';

vi.mock('./priorities.ts', { spy: true });

let store: ClearableStore;
beforeAll(() => (window.scrollTo = vi.fn()));
beforeEach(() => (store = inMemoryStore()));
afterEach(() => {
  cleanup();
  vi.mocked(prioritiesFor).mockReset();
});

const open = () => render(<PlanSection store={store} />);
const threeDays: PlanChoice = { ...firstChoice, days: 3, minutesPerDay: 30 };

function openPlan(choice: PlanChoice = threeDays) {
  saveChoice(store, choice);
  return open();
}

const day = (number: number) => {
  const heading = screen.getByRole('heading', { name: `Day ${number}` });
  const box = heading.closest('details');
  if (!box) throw new Error(`Day ${number} isn't something to open and close`);
  return box;
};
const openDays = () => [1, 2, 3].filter((number) => day(number).open);

describe('without a plan', () => {
  it('asks what it depends on, then makes one and keeps it', async () => {
    const { container } = open();
    await userEvent.click(screen.getByRole('radio', { name: 'Frontend' }));
    expect(screen.getByRole('radio', { name: 'React' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Python' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Angular' }));
    await userEvent.click(screen.getByRole('radio', { name: '3 days' }));
    await userEvent.click(screen.getByRole('radio', { name: '2 hours' }));
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByRole('button', { name: 'Make the plan' }));
    expect(
      screen.getByText(/^Frontend with Angular, 3 days, about 2 hours a day/),
    ).toBeInTheDocument();
    expect(screen.getByText(/no bugs in Angular yet/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interview plan' })).toHaveFocus();
    expect(loadChoice(store)).toMatchObject({ job: 'frontend', stack: 'angular', days: 3 });
  });
});

describe('a plan', () => {
  it('opens on the first day, with links to its pages and their questions', async () => {
    const { container } = openPlan();
    expect(openDays()).toEqual([1]);
    const today = within(day(1));
    expect(today.getByRole('link', { name: '== and equals' })).toHaveAttribute(
      'href',
      lessonHref('java-equality'),
    );
    expect(today.getByRole('link', { name: 'The question about == and equals' })).toHaveAttribute(
      'href',
      planQuestionHref('lesson/java-equality'),
    );
    await expectNoAxeViolations(container);
  });

  it('ticks off what the browser knows is done, and moves to the next day', async () => {
    markRead(store, 'db-indexes', true);
    openPlan();
    expect(openDays()).toEqual([1]);
    expect(within(day(1)).getByText(/1 of 5 done/)).toBeInTheDocument();
    cleanup();

    markRead(store, 'java-equality', true);
    persistBestScores(store, { 'not-your-booking': 0 });
    open();
    expect(openDays()).toEqual([1]);
    expect(within(day(1)).getByText(/3 of 5 done/)).toBeInTheDocument();
    cleanup();

    saveMarks(store, { had: ['lesson/db-indexes'], again: ['lesson/java-equality'] });
    const { container } = open();
    expect(openDays()).toEqual([2]);
    expect(within(day(1)).getByText(/5 of 5 done/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('comes before a Path again once somebody follows a page from it', async () => {
    for (const heading of [/^Day 1/, /^Time left\?/]) {
      saveCurrentPath(store, 'on-call');
      openPlan();
      const list = screen.getByRole('heading', { name: heading }).closest('details');
      const pages = within(required(list, 'the day')).getAllByRole('link');
      const page = heading.test('Day 1') ? pages[0] : pages.at(-1);
      await userEvent.click(required(page, 'a page'));
      expect(loadCurrentPath(store)).toBeNull();
      cleanup();
    }
  });

  it('says when something goes on the next day', () => {
    openPlan({ job: 'frontend', stack: 'react', days: 14, minutesPerDay: 30 });
    expect(screen.getAllByText(/the rest tomorrow/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Continue').length).toBeGreaterThan(0);
  });

  it('says what to do with a day that’s only reading', () => {
    openPlan({ ...firstChoice, minutesPerDay: 30 });
    expect(screen.getAllByText(/^Only reading today/)).not.toHaveLength(0);
    expect(within(day(1)).queryByText(/^Only reading today/)).not.toBeInTheDocument();
  });

  it('repeats on the last day, starting with the marked questions', () => {
    saveMarks(store, { had: ['lesson/db-indexes'], again: ['lesson/java-equality'] });
    openPlan();
    const last = within(day(3));
    expect(last.getByText(/^Nothing new today/)).toBeInTheDocument();
    const [marked, open] = last.getAllByRole('listitem').map((question) => question.textContent);
    expect(marked).toMatch(/== and equals.*You wanted to see it again$/);
    expect(open).toMatch(/Not answered yet$/);
    expect(last.getByRole('heading', { name: /^Time left\?/ })).toBeInTheDocument();
    expect(last.getByRole('link', { name: "My booking isn't mine" })).toBeInTheDocument();
    expect(loadMarks(store).again).toEqual(['lesson/java-equality']);
  });

  it('says so when the site hasn’t got enough for all the days', () => {
    vi.mocked(prioritiesFor).mockReturnValue(prioritiesFor('backend', 'python').slice(0, 10));
    openPlan({ job: 'backend', stack: 'python', days: 14, minutesPerDay: 120 });
    expect(screen.getByText(/^That’s everything we have for this job/)).toBeInTheDocument();
  });

  it('can be changed', async () => {
    openPlan();
    await userEvent.click(screen.getByRole('button', { name: 'Change' }));
    expect(screen.getByRole('radio', { name: '3 days' })).toBeChecked();
  });

  it('can be removed, after asking once', async () => {
    markRead(store, 'db-indexes', true);
    openPlan();
    await userEvent.click(screen.getByRole('button', { name: 'Remove the plan' }));
    const dialog = screen.getByRole('dialog', { name: 'Remove your plan?' });
    await expectNoAxeViolations(dialog);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep the plan' }));
    expect(loadChoice(store)).toEqual(threeDays);

    await userEvent.click(screen.getByRole('button', { name: 'Remove the plan' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove it' }));
    expect(loadChoice(store)).toBeNull();
    expect(loadRead(store)).toEqual(['db-indexes']);
    expect(screen.getByRole('button', { name: 'Make the plan' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interview plan' })).toHaveFocus();
  });
});
