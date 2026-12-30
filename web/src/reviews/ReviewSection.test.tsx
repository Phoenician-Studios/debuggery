// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadBestScores, persistBestScores, practicedScore } from '../best-scores/bestScores.ts';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { chooseElsewhere } from '../test/chooseElsewhere.ts';
import { countedPlays } from '../test/countedPlays.ts';
import ReviewSection from './ReviewSection.tsx';

const loan = { id: 'renew-a-loan', title: 'Let members renew a loan online' };
/** The one with nothing that has to change. */
const bill = { id: 'split-a-bill', title: 'Split a bill evenly' };
/** The one with two problems on the same line. */
const menu = { id: 'cache-the-menu', title: 'Keep the menu in memory' };
/** The line behind each of its problems, and one that only looks wrong. */
const lines = {
  dueDate: /^Added line 37: const dueOn = addDays/,
  waitingList: /^Added line 34: return \{ status: 409, body: \{ reason: 'others-waiting'/,
  waitingRule: /^Added line 33: if \(waiting/,
  loanColumns: /^Added line 42: const row = this\.db\.prepare/,
};

// A review has a button for every changed line, so finding them by name takes a busy machine a while.
vi.setConfig({ testTimeout: 20_000 });

window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

// The links to lessons load every lesson. That takes seconds on a busy machine, so no test pays for it.
beforeAll(async () => {
  await import('../lesson-links/LessonLinks.tsx');
}, 30_000);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Playing for a score is offered after the first solved bug. */
function storeWithASolvedLevel() {
  const store = inMemoryStore();
  persistBestScores(store, { 'pagination-gap': practicedScore });
  return store;
}

async function openReview(store: ClearableStore = inMemoryStore(), { id, title } = loan) {
  const { container, unmount } = render(<ReviewSection reviewId={id} store={store} />);
  const heading = await screen.findByRole('heading', { level: 1, name: title }, { timeout: 5_000 });
  // The page puts focus on its heading when it opens. A test that moves focus has to come after that.
  await waitFor(() => expect(heading).toHaveFocus());
  return { user: userEvent.setup(), store, container, unmount };
}

async function comment(user: UserEvent, line: RegExp, kind: string, note = '') {
  await user.click(screen.getByRole('button', { name: line }));
  if (note) await user.type(screen.getByLabelText(/^What would you write/), note);
  await user.click(screen.getByRole('button', { name: new RegExp(`^${kind}`) }));
}

const button = (name: string) => screen.getByRole('button', { name });

describe('a code review', () => {
  it('asks what kind of problem a line has, and keeps the comment under it', async () => {
    const { user, container } = await openReview();
    await user.click(screen.getByRole('button', { name: lines.dueDate }));
    expect(screen.getByRole('heading', { name: 'What kind of problem is it?' })).toHaveFocus();
    await expectNoAxeViolations(container);

    await user.type(screen.getByLabelText(/^What would you write/), 'Count from the due date');
    await user.click(screen.getByRole('button', { name: /^Correctness/ }));
    expect(screen.getByRole('button', { name: lines.dueDate })).toHaveFocus();
    expect(screen.getByText('Your comment')).toBeInTheDocument();
    const end = screen.getByRole('region', { name: 'Finish your review' });
    expect(within(end).getByRole('listitem')).toHaveTextContent(
      'Correctness, renewLoan.ts, line 37: “Count from the due date”',
    );

    await user.click(button('Remove'));
    expect(screen.queryByText('Your comment')).not.toBeInTheDocument();
  });

  it('lets a keyboard skip a file instead of going through its lines', async () => {
    const { user } = await openReview();
    const [skip] = screen.getAllByRole('button', { name: 'Skip this file' });
    skip?.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('End of migrations/002-renewals.sql')).toHaveFocus();
    await user.tab();
    expect(screen.getAllByRole('button', { name: 'Skip this file' })[1]).toHaveFocus();
  });

  it('can be played with the keyboard alone', async () => {
    const { user } = await openReview();
    const line = screen.getByRole('button', { name: lines.dueDate });
    line.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'What kind of problem is it?' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(line).toHaveFocus();
    expect(screen.queryByLabelText(/^What would you write/)).not.toBeInTheDocument();

    await user.keyboard('{Enter}{Tab}{Enter}');
    expect(screen.getByText('Your comment')).toBeInTheDocument();
    button('Request changes').focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'You found 1 of the 3 problems' })).toHaveFocus();
  });

  it('wants a comment before it takes a request for changes', async () => {
    const { user } = await openReview();
    expect(button('Request changes')).toBeDisabled();
    await comment(user, lines.dueDate, 'Correctness');
    expect(button('Request changes')).toBeEnabled();
  });

  it('offers a score once something is solved, as on Levels', async () => {
    const { unmount } = await openReview();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    unmount();
    await openReview(storeWithASolvedLevel());
    expect(screen.getByRole('radio', { name: 'Practice' })).toBeChecked();
  });

  it('offers a score right after the first review, for doing it again', async () => {
    const { user } = await openReview(undefined, bill);
    await user.click(button('Approve'));
    await user.click(button('Review it again'));
    expect(screen.getByRole('radio', { name: 'Practice' })).toBeChecked();
  });

  it('follows a choice made elsewhere until there’s a comment', async () => {
    const { user, store } = await openReview(storeWithASolvedLevel());
    chooseElsewhere(store, true);
    expect(screen.getByRole('radio', { name: 'For a score' })).toBeChecked();
    await comment(user, lines.dueDate, 'Correctness');
    chooseElsewhere(store, false);
    expect(screen.getByRole('radio', { name: 'For a score' })).toBeChecked();
    await user.click(button('Remove'));
    expect(screen.getByRole('radio', { name: 'Practice' })).toBeChecked();
  });

  it('goes by the choice as it is now when it opens again with nothing in it', async () => {
    const { user, store, unmount } = await openReview(storeWithASolvedLevel());
    await user.click(screen.getByRole('radio', { name: 'For a score' }));
    unmount();
    chooseElsewhere(store, false);
    await openReview(store);
    expect(screen.getByRole('radio', { name: 'Practice' })).toBeChecked();
  });

  it('compares the review with a senior reviewer’s', async () => {
    const { user, store, container } = await openReview(storeWithASolvedLevel());
    await user.click(screen.getByRole('radio', { name: /score/i }));
    await comment(user, lines.dueDate, 'Correctness');
    await comment(user, lines.waitingList, 'Correctness');
    await comment(user, lines.loanColumns, 'Security');
    await user.click(button('Request changes'));

    const results = screen.getByRole('region', { name: 'How it went' });
    expect(results).toHaveTextContent('You requested changes, and so would we');
    expect(results).toHaveTextContent('Your score: 62 of 100.');
    expect(screen.getByText(/^You found it: /)).toHaveClass('right-answer');
    expect(screen.getByText(/^You saw it, and we’d call it security/)).not.toHaveClass(
      'right-answer',
    );
    expect(screen.getByText('Worth a second look, but this one is right.')).toBeInTheDocument();
    expect(screen.getAllByText('You didn’t mention this.')).toHaveLength(1);
    expect(screen.getByText('You didn’t mention this, and that’s fine.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: lines.dueDate })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Next code review: / })).toBeInTheDocument();
    expect(loadBestScores(store)[loan.id]).toBe(62);
    expect(
      await screen.findByRole('heading', { name: /^The lessons? behind it$/ }, { timeout: 5_000 }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads from each problem in the results to its comment', async () => {
    const { user } = await openReview();
    await user.click(button('Approve'));
    await user.click(button('The two weeks start today, not on the due date'));
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer.*This counts from today/);
  });

  it('tells two comments on the same line apart', async () => {
    const { user } = await openReview(undefined, menu);
    await user.click(button('Approve'));
    await user.click(button('An old menu can be stored after the cache was cleared'));
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer.*Clearing the cache/);
    await user.click(button('The name of the cache is written out four times'));
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer · Taste/);
  });

  it('leads from comment to comment, on to what the author changed, and back', async () => {
    const { user, container } = await openReview();
    await user.click(button('Approve'));
    const results = screen.getByRole('heading', { name: 'There were 3 problems to find' });
    await user.click(button('The two weeks start today, not on the due date'));
    /** The links under a comment are for the one that has the focus. */
    const follow = async (name: string) => {
      const comment = document.activeElement as HTMLElement;
      await user.click(within(comment).getByRole('button', { name }));
    };

    await follow('Back to the results');
    expect(results).toHaveFocus();

    await user.click(button('The two weeks start today, not on the due date'));
    await follow("Next: The response contains everyone's name and phone number");
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer · Security/);
    await follow('Next: Nothing tests the rule about the waiting list');
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer · Missing test/);
    await follow("Next: d and n don't say what they are");
    expect(document.activeElement).toHaveTextContent(/^A senior reviewer · Taste/);

    const changes = screen.getByText('What Noor changed after the review', { selector: 'summary' });
    expect(changes.closest('details')).not.toHaveAttribute('open');
    await follow('What Noor changed after the review');
    expect(changes).toHaveFocus();
    expect(changes.closest('details')).toHaveAttribute('open');
    await expectNoAxeViolations(container);
  });

  it('disagrees with approving it, and saves no score in practice', async () => {
    const { user, store } = await openReview();
    await user.click(button('Approve'));
    const results = screen.getByRole('region', { name: 'How it went' });
    expect(results).toHaveTextContent('You approved it. We’d request changes');
    expect(results).not.toHaveTextContent('Your score');
    expect(loadBestScores(store)[loan.id]).toBe(practicedScore);
  });

  it('agrees with approving one that is fine, without counting the nit', async () => {
    const { user, store, container } = await openReview(storeWithASolvedLevel(), bill);
    await user.click(screen.getByRole('radio', { name: /score/i }));
    await user.click(button('Approve'));
    const results = screen.getByRole('region', { name: 'How it went' });
    expect(results).toHaveTextContent('This pull request had no problems to find');
    expect(results).toHaveTextContent('You approved it, and so would we');
    expect(within(results).queryByText('Missed')).not.toBeInTheDocument();
    expect(loadBestScores(store)[bill.id]).toBe(100);
    await expectNoAxeViolations(container);
  });

  it('is still there after a reload, before and after it is sent', async () => {
    const { user, store, unmount } = await openReview();
    await comment(user, lines.waitingRule, 'Missing test');
    unmount();

    const second = await openReview(store);
    expect(screen.getByText('Your comment')).toBeInTheDocument();
    await second.user.click(button('Request changes'));
    second.unmount();

    const { user: later } = await openReview(store);
    expect(
      screen.getByRole('heading', { name: 'You found 1 of the 3 problems' }),
    ).not.toHaveFocus();
    await later.click(button('Review it again'));
    expect(screen.queryByText('Your comment')).not.toBeInTheDocument();
    expect(button('Approve')).toBeInTheDocument();
  });

  it('counts the first selected line as the start, and sending as the end', async () => {
    const plays = countedPlays();
    const { user } = await openReview();
    expect(plays).toEqual([]);
    await comment(user, lines.dueDate, 'Correctness');
    await user.click(button('Request changes'));
    await waitFor(() =>
      expect(plays).toEqual([
        { item: loan.id, event: 'start' },
        { item: loan.id, event: 'solve' },
      ]),
    );
  });

  it('is marked as reviewed in the list of reviews once it is sent', async () => {
    const { user } = await openReview(undefined, bill);
    const listedReview = async () => {
      await user.click(screen.getByRole('button', { name: /show the list$/ }));
      return within(await screen.findByRole('dialog', { name: 'All code reviews' })).getByRole(
        'link',
        {
          name: new RegExp(bill.title),
        },
      );
    };
    expect(await listedReview()).not.toHaveTextContent('Reviewed');
    await user.click(button('Close'));
    await user.click(button('Approve'));
    expect(await listedReview()).toHaveTextContent('Reviewed');
  });

  it('shows unchanged code when asked', async () => {
    const { user } = await openReview();
    expect(screen.queryByText(/BEGIN/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Show \d+ unchanged lines$/ }));
    expect(screen.getByRole('button', { name: /BEGIN/ })).toBeInTheDocument();
    expect(document.activeElement).toHaveClass('review-row');
  });

  it('keeps focus on a line that was folded away, once it has a comment', async () => {
    const { user } = await openReview();
    await user.click(screen.getByRole('button', { name: /^Show \d+ unchanged lines$/ }));
    await comment(user, /BEGIN/, 'Taste');
    expect(screen.getByRole('button', { name: /BEGIN/ })).toHaveFocus();
  });
});

it('says so when there is no such review', async () => {
  render(<ReviewSection reviewId="long-gone" store={inMemoryStore()} />);
  expect(await screen.findByText(/There’s no code review called “long-gone”/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /All code reviews/ })).toBeInTheDocument();
});
