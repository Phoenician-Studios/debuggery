// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ticketSale } from '../blueprints/catalog.ts';
import { firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref, reviewsHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { saveChoice } from '../interview-plan/choice.ts';
import { sections } from '../menu/places.ts';
import {
  blueprintHref,
  interviewPlanHref,
  interviewPracticeHref,
} from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { LandingScreen } from './LandingScreen.tsx';
import { incidentId, orderLogs } from './orderLogs.ts';
import { whereYouAre } from './whereYouAre.ts';

window.scrollTo = vi.fn();

afterEach(cleanup);

const line = (number: number) =>
  screen.getByRole('button', { name: new RegExp(`^Line ${number}:`) });

describe('LandingScreen', () => {
  it('says what this is, sends a newcomer to an easy bug and passes axe', async () => {
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.title).toBe('Debuggery');
    expect(screen.getByRole('link', { name: /Start with an easy bug/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    expect(screen.getByRole('link', { name: 'Try an easy incident' })).toHaveAttribute(
      'href',
      incidentHref(whereYouAre({}).nextIncident?.id ?? ''),
    );
    await expectNoAxeViolations(container);
  });

  it('goes on with the next bug for someone who has solved one', async () => {
    const scores = { [firstLevelId]: 80 };
    const store = inMemoryStore();
    persistBestScores(store, scores);
    const { container } = render(<LandingScreen store={store} />);
    const nextId = whereYouAre(scores).next?.id ?? '';
    // At the top, and again at the end of the page.
    const links = screen.getAllByRole('link', { name: /^Next bug: / });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      levelHref(nextId),
      levelHref(nextId),
    ]);
    expect(screen.getByText(`You’ve solved 1 of ${levels.length} bugs.`)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Start with|first bug/ })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it.each([
    ['a newcomer', {}, /^Start with an easy bug/],
    ['someone who has solved a bug', { [firstLevelId]: 80 }, /^Next bug: /],
  ])('takes %s back to their interview plan first', async (_who, scores, otherwise) => {
    const store = inMemoryStore();
    persistBestScores(store, scores);
    saveChoice(store, { job: 'backend', stack: 'typescript', days: 3, minutesPerDay: 60 });
    const { container } = render(<LandingScreen store={store} />);
    const plan = screen.getByRole('link', { name: /^Continue your plan/ });
    expect(plan).toHaveAttribute('href', interviewPlanHref);
    expect(plan.nextElementSibling).toHaveAccessibleName(otherwise);
    await expectNoAxeViolations(container);
  });

  it('keeps up when another tab or the account adds a solved bug', () => {
    const store = inMemoryStore();
    const { rerender } = render(<LandingScreen store={store} />);
    persistBestScores(store, { [firstLevelId]: 80 });
    rerender(<LandingScreen store={store} />);
    expect(screen.getByText(`You’ve solved 1 of ${levels.length} bugs.`)).toBeInTheDocument();
  });

  it('leads back to the map once every bug is solved', () => {
    const store = inMemoryStore();
    persistBestScores(store, Object.fromEntries(levels.map(({ id }) => [id, 100])));
    render(<LandingScreen store={store} />);
    const [link] = screen.getAllByRole('link', { name: /Back to the map/ });
    expect(link).toHaveAttribute('href', universeHref);
  });

  it('ends with the first bug for a new visitor', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const end = within(screen.getByRole('region', { name: 'Start with one bug.' }));
    expect(end.getByRole('link', { name: /Open the first bug/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
  });

  it('leads to the menu’s sections, the code reviews and interview practice', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const ways = screen.getByRole('navigation', { name: 'What you can do here' });
    const names = ['Bug Hunt', 'Incidents', 'Labs', 'Learn', 'Code review', 'Interview practice'];
    const hrefs = [
      ...sections.slice(0, 4).map(({ href }) => href),
      reviewsHref,
      interviewPracticeHref,
    ];
    const links = within(ways).getAllByRole('link');
    expect(links).toHaveLength(names.length);
    names.forEach((name, index) => {
      expect(links[index]).toHaveTextContent(name);
      expect(links[index]).toHaveAttribute('href', hrefs[index]);
    });
  });

  it('shows one order from an incident and two evenings of the ticket sale', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const incident = screen.getByRole('region', { name: 'A customer gets charged twice' });
    expect(within(incident).getAllByRole('listitem')).toHaveLength(orderLogs.length);
    expect(within(incident).getByRole('link', { name: /Investigate it/ })).toHaveAttribute(
      'href',
      incidentHref(incidentId),
    );
    const lab = screen.getByRole('region', { name: /12 times the servers/ });
    expect(within(lab).getAllByRole('figure')).toHaveLength(2);
    expect(within(lab).getByRole('link', { name: /Open the lab/ })).toHaveAttribute(
      'href',
      blueprintHref(ticketSale.id),
    );
  });

  it('lets a visitor solve a bug, with a reply to every click', async () => {
    const user = userEvent.setup();
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    const reply = screen.getByRole('status');
    expect(screen.getByText('Select the line that’s wrong.')).toBeInTheDocument();

    await guessLine(user, line(2));
    expect(reply).toHaveTextContent('That line is fine. Every coffee adds one stamp.');
    expect(screen.queryByRole('button', { name: /^Line 2:/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /See what happened/ }));
    expect(screen.getByText('stamps = 10, isFree = false')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await guessLine(user, line(3));
    expect(screen.getByText('You found it.')).toHaveFocus();
    expect(screen.getByRole('link', { name: /Now try a real one/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });
});
