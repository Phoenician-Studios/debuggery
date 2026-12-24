// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { incidentHref } from '../bug-hunt/useHashRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { incidents } from './catalog.ts';
import IncidentsScreen from './IncidentsScreen.tsx';

window.scrollTo = vi.fn();
afterEach(cleanup);

const [easiest, second] = incidents;

it('lists every incident and starts a newcomer on the easiest', async () => {
  const { container } = render(<IncidentsScreen store={inMemoryStore()} />);
  expect(screen.getByRole('heading', { name: 'Incidents' })).toHaveFocus();
  expect(screen.getAllByRole('listitem')).toHaveLength(incidents.length);
  expect(screen.getByRole('link', { name: /Start with the easiest/ })).toHaveAttribute(
    'href',
    incidentHref(required(easiest, 'an incident').id),
  );
  await expectNoAxeViolations(container);
});

it('names a link after the incident, without its whole report', () => {
  const store = inMemoryStore();
  const { id, title, minutes, alert } = required(easiest, 'an incident');
  persistBestScores(store, { [id]: 85 });
  render(<IncidentsScreen store={store} />);
  const [link] = within(screen.getByRole('list')).getAllByRole('link');
  for (const part of [title, 'easy', `About ${minutes} min`, 'Resolved, 85/100']) {
    expect(link).toHaveAccessibleName(expect.stringContaining(part));
  }
  expect(link).not.toHaveAccessibleName(expect.stringContaining(alert.from));
});

it('does not name the topics, which can give the cause away', () => {
  render(<IncidentsScreen store={inMemoryStore()} />);
  expect(screen.getByRole('list')).not.toHaveTextContent(/connection pools|early returns/);
});

it('marks a resolved one and offers the next', () => {
  const store = inMemoryStore();
  persistBestScores(store, { [required(easiest, 'an incident').id]: 85 });
  render(<IncidentsScreen store={store} />);
  const [row] = screen.getAllByRole('listitem');
  expect(within(required(row, 'a row')).getByText('Resolved, 85/100')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Take the next one/ })).toHaveAttribute(
    'href',
    incidentHref(required(second, 'a second incident').id),
  );
});

it('has nothing to offer once all are resolved', async () => {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(incidents.map(({ id }) => [id, 70])));
  const { container } = render(<IncidentsScreen store={store} />);
  expect(screen.getByText('You’ve resolved all of them.')).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
