// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { markRead } from '../lessons/readLessons.ts';
import { problemHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { saveDraft, saveSolved } from '../problems/notebook.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import ProgressScreen from './ProgressScreen.tsx';

window.scrollTo = vi.fn();
afterEach(cleanup);

const signedOut: ComponentProps<typeof ProgressScreen>['account'] = {
  session: { signInWith: ['github'], player: null },
  saveStatus: 'saved',
};

const [first, second] = problems.map(({ id, title }) => ({ id, title }));

it('tells a newcomer what will show up, and where to start', async () => {
  const { container } = render(<ProgressScreen store={inMemoryStore()} account={signedOut} />);
  expect(screen.getByText(/^Nothing finished yet/)).toBeInTheDocument();
  expect(screen.getAllByText(/^Start with/)).toHaveLength(6);
  expect(screen.getByText(/^0 of \d+ reviewed$/)).toBeInTheDocument();
  expect(screen.queryByText('Left half done')).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Skills' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('shows what is solved and what was left half done', async () => {
  const store = inMemoryStore();
  saveSolved(store, required(first, 'a problem').id);
  const started = required(second, 'another problem');
  saveDraft(store, started.id, '// half done');
  const { container } = render(<ProgressScreen store={store} account={signedOut} />);
  expect(screen.getByText(`1 of ${problems.length} solved`)).toBeInTheDocument();
  const unfinished = screen.getByRole('region', { name: 'Left half done' });
  expect(unfinished).toHaveTextContent(started.title);
  expect(unfinished.querySelector('a')).toHaveAttribute('href', problemHref(started.id));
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

it('offers to sign in, and says progress is only in this browser until then', async () => {
  const { container } = render(<ProgressScreen store={inMemoryStore()} account={signedOut} />);
  expect(screen.getByRole('button', { name: 'Sign in with GitHub' })).toBeInTheDocument();
  expect(screen.getByText(/It’s saved in this browser\.$/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('tells a signed-in player what their account keeps and what it doesn’t', async () => {
  const provider = 'github' as const;
  const player = { id: 42, username: 'mira-dev', provider, signedUpAt: '2026-12-01' };
  const session = { signInWith: [provider], player };
  const { container } = render(
    <ProgressScreen store={inMemoryStore()} account={{ ...signedOut, session }} />,
  );
  expect(
    screen.getByText(/Your account keeps your scores and solved problems\./),
  ).toBeInTheDocument();
  expect(screen.getByText('Your progress is saved.', { exact: false })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
