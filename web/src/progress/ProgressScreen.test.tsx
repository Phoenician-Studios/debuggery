// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import type { Session } from '../account/session.ts';
import { SignInContext } from '../account/signInContext.ts';
import {
  levelHref,
  problemHref,
  problemsHref,
  progressHref,
  reviewsHref,
} from '../addresses/hrefs.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { levels } from '../catalog/levels.ts';
import { incidents } from '../catalog/incidents.ts';
import { lessons } from '../catalog/lessons.ts';
import { problems } from '../catalog/problems.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { reviews } from '../catalog/reviews.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { mira } from '../test/mira.ts';
import { required } from '../test/required.ts';
import ProgressScreen from './ProgressScreen.tsx';

window.scrollTo = vi.fn();
afterEach(cleanup);

const signedOut: ComponentProps<typeof ProgressScreen>['account'] = {
  session: { signInWith: ['github'], needsAccount: false, player: null },
  saveStatus: 'saved',
};

const [first, second] = problems.map(({ id, title }) => ({ id, title }));

const practice = () => screen.getByRole('region', { name: 'Practice' });
const rowsOf = (region: HTMLElement) => within(region).getAllByRole('listitem');

it('shows a newcomer where to start, and how much there is instead of zeros', async () => {
  const { container } = render(<ProgressScreen store={inMemoryStore()} account={signedOut} />);
  const [first, ...rest] = rowsOf(practice());
  expect(first).toHaveTextContent('Start here');
  expect(first).toHaveTextContent(`${levels.length} bugs`);
  const start = within(required(first, 'a row')).getByRole('link', { name: /^Start: / });
  expect(levels.map(({ id }) => levelHref(id))).toContain(start.getAttribute('href'));
  expect(rest).toHaveLength(4);
  rest.forEach((row) => expect(row).not.toHaveTextContent('Start here'));
  expect(screen.getAllByRole('link', { name: /^Start: / })).toHaveLength(6);
  expect(practice()).not.toHaveTextContent(/Half done|0 of/);
  expect(screen.queryByRole('region', { name: 'Skills' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('leads with what was left half done, and counts what is solved', async () => {
  const store = inMemoryStore();
  saveSolved(store, required(first, 'a problem').id);
  const started = required(second, 'another problem');
  saveDraft(store, started.id, '// half done');
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const row = required(rowsOf(practice())[0], 'a row');
  expect(row).toHaveTextContent('Half done');
  expect(row).toHaveTextContent(`1 of ${problems.length} solved`);
  expect(within(row).getByRole('heading', { name: started.title })).toBeInTheDocument();
  expect(within(row).getByRole('link', { name: `Continue: ${started.title}` })).toHaveAttribute(
    'href',
    problemHref(started.id),
  );
  expect(within(row).getByRole('link', { name: 'Problems' })).toHaveAttribute('href', problemsHref);
  expect(screen.getByText('solved', { selector: 'strong' }).parentElement).toHaveTextContent(
    /^1 of \d+ solved$/,
  );
  expect(practice()).not.toHaveTextContent('Start here');
  await expectNoAxeViolations(container);
});

it('leads with a half-done thing even when nothing is finished', async () => {
  const store = inMemoryStore();
  const started = required(second, 'a problem');
  saveDraft(store, started.id, '// half done');
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const row = required(rowsOf(practice())[0], 'a row');
  expect(row).toHaveTextContent('Half done');
  expect(row).toHaveTextContent(`${problems.length} problems`);
  expect(within(row).getByRole('link', { name: `Continue: ${started.title}` })).toBeInTheDocument();
  expect(practice()).not.toHaveTextContent('Start here');
  await expectNoAxeViolations(container);
});

it('names three half-done things in one activity and counts the rest', async () => {
  const store = inMemoryStore();
  const [leading, third, fourth, ...unnamed] = problems.slice(0, 5);
  problems.slice(0, 5).forEach(({ id }) => saveDraft(store, id, '// half done'));
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const row = required(rowsOf(practice())[0], 'a row');
  expect(within(row).getByRole('heading')).toHaveTextContent(required(leading, 'a problem').title);
  for (const { id, title } of [required(third, 'a problem'), required(fourth, 'a problem')])
    expect(within(row).getByRole('link', { name: title })).toHaveAttribute('href', problemHref(id));
  expect(row).toHaveTextContent('and 2 more');
  unnamed.forEach(({ title }) => expect(row).not.toHaveTextContent(title));
  await expectNoAxeViolations(container);
});

it('keeps a finished activity in the list, last and with nothing left to open', async () => {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(reviews.map(({ id }) => [id, 80])));
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const row = required(rowsOf(practice()).at(-1), 'a row');
  expect(row).toHaveTextContent('All done.');
  expect(row).toHaveTextContent(`${reviews.length} of ${reviews.length} reviewed`);
  expect(within(row).getAllByRole('link')).toHaveLength(1);
  expect(within(row).getByRole('link', { name: 'Code review' })).toHaveAttribute(
    'href',
    reviewsHref,
  );
  await expectNoAxeViolations(container);
});

it('has nothing left to open once everything is done', async () => {
  const store = inMemoryStore();
  const scored = [...levels, ...incidents, ...reviews];
  persistBestScores(store, Object.fromEntries(scored.map(({ id }) => [id, 80])));
  problems.forEach(({ id }) => saveSolved(store, id));
  blueprints.forEach(({ id }) => saveSolvedBlueprint(store, id));
  lessons.forEach(({ id }) => markRead(store, id, true));
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const toSolve = scored.length + problems.length + blueprints.length;
  expect(screen.getByText('solved', { selector: 'strong' }).parentElement).toHaveTextContent(
    `${toSolve} of ${toSolve} solved`,
  );
  expect(screen.getByText('read', { selector: 'strong' }).parentElement).toHaveTextContent(
    `${lessons.length} of ${lessons.length} read`,
  );
  const rows = [...rowsOf(practice()), ...rowsOf(screen.getByRole('region', { name: 'Reading' }))];
  expect(rows).toHaveLength(6);
  rows.forEach((row) => expect(row).toHaveTextContent('All done.'));
  expect(screen.queryByRole('link', { name: /^(Continue|Start|Open): / })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('says difficulty and how much is done in words, not only in color', async () => {
  const store = inMemoryStore();
  const easy = required(
    levels.find(({ difficulty }) => difficulty === 'easy'),
    'an easy Level',
  );
  persistBestScores(store, { [easy.id]: 60 });
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const bugHunt = required(
    rowsOf(practice()).find((row) => within(row).queryByRole('link', { name: 'Bug Hunt' })),
    'the Bug Hunt row',
  );
  expect(
    within(bugHunt).getByRole('img', { name: /^Easy 1 of \d+, Medium 0 of \d+, Hard 0 of \d+$/ }),
  ).toBeInTheDocument();
  expect(screen.getByText(/^Easy 1 of \d+$/)).toBeInTheDocument();
  expect(screen.getByText(/^Labs 0 of \d+$/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('shows what a sync brought in while the page was open', async () => {
  const store = inMemoryStore();
  const { container, rerender } = render(<ProgressScreen store={store} account={signedOut} />);
  saveSolved(store, required(first, 'a problem').id);
  rerender(<ProgressScreen store={store} account={{ ...signedOut }} />);
  expect(practice()).toHaveTextContent(`1 of ${problems.length} solved`);
  await expectNoAxeViolations(container);
});

it('counts nothing for saved ids that are no longer on the site', async () => {
  const store = inMemoryStore();
  persistBestScores(store, { 'long-gone': 100 });
  saveSolved(store, 'gone-too');
  markRead(store, 'gone-as-well', true);
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  for (const done of ['solved', 'read'])
    expect(screen.getByText(done, { selector: 'strong' }).parentElement).toHaveTextContent(
      new RegExp(`^0 of \\d+ ${done}$`),
    );
  await expectNoAxeViolations(container);
});

it('says which skills were read about and never practiced', async () => {
  const store = inMemoryStore();
  markRead(store, 'db-indexes', true);
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  const skills = screen.getByRole('region', { name: 'Skills' });
  const rows = within(skills).getAllByRole('listitem');
  expect(rows).toHaveLength(1);
  expect(rows[0]).toHaveTextContent(/^Databases0 of \d+ practiced1 of \d+ read/);
  expect(within(skills).getByRole('link', { name: 'Find a bug' })).toBeInTheDocument();
  expect(skills).toHaveTextContent(/Not started: .*Security/);
  await expectNoAxeViolations(container);
});

it('says progress is only in this browser until the player signs in', async () => {
  const { container } = render(<ProgressScreen store={inMemoryStore()} account={signedOut} />);
  expect(screen.getByText('It’s saved in this browser.')).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('says the same before the account has answered', async () => {
  const account = { session: null, saveStatus: 'saving' } as const;
  const { container } = render(<ProgressScreen store={inMemoryStore()} account={account} />);
  expect(screen.getByText('It’s saved in this browser.')).toBeInTheDocument();
  expect(screen.queryByText(/Saving your progress/)).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('offers to sign in where that is possible', async () => {
  const openSignIn = vi.fn();
  const { container } = render(
    <SignInContext value={{ open: openSignIn, providers: ['github'], address: progressHref }}>
      <ProgressScreen store={inMemoryStore()} account={signedOut} />
    </SignInContext>,
  );
  await userEvent.click(screen.getByRole('button', { name: /^Sign in/ }));
  expect(openSignIn).toHaveBeenCalledOnce();
  await expectNoAxeViolations(container);
});

it('tells a signed-in player what their account keeps and what it doesn’t', async () => {
  const session: Session = { signInWith: ['github'], needsAccount: false, player: mira };
  const { container } = render(
    <ProgressScreen store={inMemoryStore()} account={{ ...signedOut, session }} />,
  );
  expect(
    screen.getByText(/Your account keeps your scores and solved problems\./),
  ).toBeInTheDocument();
  expect(screen.getByText('Your progress is saved.', { exact: false })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
