// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ticketSale } from '../blueprints/catalog.ts';
import { firstLevelId } from '../bug-hunt/catalog.ts';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { sections } from '../menu/places.ts';
import { blueprintHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { LandingScreen } from './LandingScreen.tsx';
import { incidentId, orderLogs } from './orderLogs.ts';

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
    expect(screen.getByRole('link', { name: 'Try a hard incident' })).toHaveAttribute(
      'href',
      incidentHref(incidentId),
    );
    await expectNoAxeViolations(container);
  });

  it('sends someone who has solved a bug back to the map', () => {
    const store = inMemoryStore();
    persistBestScores(store, { [firstLevelId]: 80 });
    render(<LandingScreen store={store} />);
    expect(screen.getByRole('link', { name: /Back to the map/ })).toHaveAttribute(
      'href',
      universeHref,
    );
    expect(screen.queryByRole('link', { name: /Start with/ })).not.toBeInTheDocument();
  });

  it('leads to the four sections and to the code reviews', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const ways = screen.getByRole('navigation', { name: 'What you can do here' });
    const names = ['Bug Hunt', 'Incidents', 'Labs', 'Learn'];
    const links = within(ways).getAllByRole('link');
    expect(links).toHaveLength(names.length + 1);
    expect(links.at(-1)).toHaveAttribute('href', '#/reviews');
    names.forEach((name, index) => {
      expect(links[index]).toHaveTextContent(name);
      expect(links[index]).toHaveAttribute('href', sections[index]?.href);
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
