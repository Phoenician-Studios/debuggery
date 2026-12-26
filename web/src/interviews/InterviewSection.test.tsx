// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore, type ClearableStore } from '../bug-hunt/progress.ts';
import { designSteps } from '../system-design/designSteps.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import InterviewSection from './InterviewSection.tsx';
import { newsFeed } from './news-feed/newsFeed.ts';

beforeAll(() => {
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });
});

let store: ClearableStore;
beforeEach(() => (store = inMemoryStore()));
afterEach(cleanup);

const open = () => render(<InterviewSection interviewId={newsFeed.id} store={store} />);

function step(name: string) {
  const summary = required(
    screen.getAllByText(name, { selector: '.step__name' }).at(0)?.closest('details'),
    name,
  );
  return { details: summary, inside: within(summary) };
}

async function compare(name: string) {
  const { inside } = step(name);
  await userEvent.click(inside.getByRole('button', { name: /^Compare/ }));
}

describe('a system design interview', () => {
  it('starts with the question, and only the first step open', async () => {
    const { container } = open();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(newsFeed.title);
    expect(screen.getByText(/about 45 minutes/)).toBeInTheDocument();
    const opened = [...container.querySelectorAll('details.step')].map((one) =>
      one.hasAttribute('open'),
    );
    expect(opened).toEqual([true, false, false, false, false]);
    expect(screen.queryByText('A good answer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows a good answer beside what the player wrote, and moves focus to it', async () => {
    const { container } = open();
    const { inside } = step('Requirements');
    await userEvent.type(inside.getByLabelText('Your answer'), 'Posting and reading');
    await compare('Requirements');
    expect(inside.getByRole('heading', { name: 'A good answer' })).toHaveFocus();
    expect(inside.getByRole('heading', { name: 'Your answer' })).toBeInTheDocument();
    expect(inside.getByText('Posting and reading')).toBeInTheDocument();
    expect(inside.getAllByRole('checkbox')).toHaveLength(newsFeed.steps[1].points.length);
    await expectNoAxeViolations(container);
  });

  it('says what the step should end with, until the player compares', async () => {
    open();
    const { inside } = step('Requirements');
    const result = required(designSteps[0], 'the first step').result;
    expect(inside.getByLabelText('Your answer')).toHaveAccessibleDescription(
      expect.stringContaining(result),
    );
    await compare('Requirements');
    expect(inside.queryByText(result)).not.toBeInTheDocument();
  });

  it('scrolls to the question, so the answer to compare with stays in view', async () => {
    open();
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    await compare('Requirements');
    expect(scroll.mock.contexts.at(-1)).toHaveTextContent(newsFeed.steps[1].prompt);
  });

  it('compares without a word when the player said it out loud', async () => {
    open();
    await compare('Requirements');
    const { inside } = step('Requirements');
    expect(inside.queryByRole('heading', { name: 'Your answer' })).not.toBeInTheDocument();
    expect(inside.getByRole('heading', { name: 'A good answer' })).toBeInTheDocument();
  });

  it('goes through all five steps to a list of what to practice', async () => {
    const { container } = open();
    for (const [index, { name }] of designSteps.entries()) {
      await compare(name);
      const [first] = step(name).inside.getAllByRole('checkbox');
      await userEvent.click(required(first, 'a point'));
      const next = designSteps[index + 1]?.name ?? 'Your interview';
      await userEvent.click(step(name).inside.getByRole('button', { name: `Next: ${next}` }));
    }
    expect(screen.getByRole('heading', { name: 'Your interview' })).toHaveFocus();
    const end = within(screen.getByRole('region', { name: 'Your interview' }));
    expect(end.queryByText(new RegExp(newsFeed.steps[1].points[0]?.text ?? ''))).toBeNull();
    expect(end.getAllByRole('link', { name: 'Fan-out' })).not.toHaveLength(0);
    expect(end.getByRole('link', { name: /^Next interview: / })).toBeInTheDocument();
    expect(end.queryByRole('button', { name: 'Copy my answers' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('comes back to where the player left off, and leads to a step that was skipped', async () => {
    open();
    await userEvent.type(step('Requirements').inside.getByLabelText('Your answer'), 'Posts');
    await compare('Requirements');
    cleanup();
    open();
    expect(step('Rough numbers').details).toHaveAttribute('open');
    expect(step('Requirements').inside.getByText('Posts')).toBeInTheDocument();
    step('Bottlenecks and trade-offs').details.open = true;
    await compare('Bottlenecks and trade-offs');
    expect(
      step('Bottlenecks and trade-offs').inside.getByRole('button', {
        name: 'Next: Rough numbers',
      }),
    ).toBeInTheDocument();
  });

  it('asks before it deletes the answers', async () => {
    const { container } = open();
    await userEvent.type(step('Requirements').inside.getByLabelText('Your answer'), 'Posts');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole('button', { name: 'Keep my answers' }));
    expect(step('Requirements').inside.getByLabelText('Your answer')).toHaveValue('Posts');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete and start over' }));
    expect(step('Requirements').inside.getByLabelText('Your answer')).toHaveValue('');
  });

  it('says so when there is no such interview', () => {
    render(<InterviewSection interviewId="nowhere" store={store} />);
    expect(screen.getByText(/no system design interview called “nowhere”/)).toBeInTheDocument();
  });
});
