// @vitest-environment jsdom
import { loadSolvedBlueprints, saveSolvedBlueprint } from '../blueprints/solved.ts';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BugHunt } from '../bug-hunt/BugHunt.tsx';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import {
  currentAddress,
  adminHref,
  galaxyHref,
  incidentHref,
  levelHref,
  universeHref,
} from '../bug-hunt/useHashRoute.ts';
import { saveCaseFile, startedIncidentIds } from '../incidents/caseFile.ts';
import { incidents } from '../incidents/catalog.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { loadRead, markRead } from '../lessons/readLessons.ts';
import { loadSolved, saveSolved } from '../problems/notebook.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { guessLine } from '../test/guessLine.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';

const homeLevels = recordings.filter(({ language }) =>
  ['javascript', 'typescript'].includes(language),
);
const javaLevel = required(
  recordings.find(({ language }) => language === 'java'),
  'a Java Level',
);

function storeWithSolved(solved: readonly { id: string }[]) {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(solved.map(({ id }) => [id, 80])));
  return store;
}

function turnMotionOn() {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
    Object.assign(new EventTarget(), {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
    }),
  );
}

beforeEach(() => goTo(universeHref));

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  goTo('');
});

describe('the universe', () => {
  it('tells a first-time visitor what this is and opens an easy Level', async () => {
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Find the bug' })).toBeInTheDocument();
    const start = screen.getByRole('link', { name: /Start with an easy one/ });
    const easy = homeLevels.filter(({ difficulty }) => difficulty === 'easy');
    expect(easy.map(({ id }) => levelHref(id))).toContain(start.getAttribute('href'));
    expect(screen.queryByRole('link', { name: /Next up/ })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('lists every galaxy, suggests the next star and passes axe', async () => {
    const solved = homeLevels.slice(0, 1);
    const { container } = render(<BugHunt store={storeWithSolved(solved)} />);
    expect(screen.getByRole('heading', { name: 'Bug Hunt' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /JavaScript & TypeScript\s*1 of/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Python\s*Not built yet/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next up/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('offers every link once, with the map hidden from the tab order', () => {
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    const map = required(container.querySelector('.galaxy-map'), 'the map');
    expect(map).toHaveAttribute('aria-hidden', 'true');
    for (const control of map.querySelectorAll('a, button')) {
      expect(control).toHaveAttribute('tabindex', '-1');
    }
  });

  it('lists incidents after the galaxies, and puts a signal on the map for each', async () => {
    const incident = required(incidents[0], 'an incident');
    const { container, unmount } = render(<BugHunt store={inMemoryStore()} />);
    const list = within(screen.getByRole('region', { name: 'Incidents' }));
    const link = list.getByRole('link', { name: new RegExp(incident.title) });
    expect(link).toHaveAttribute('href', incidentHref(incident.id));
    expect(link).toHaveTextContent(`About ${incident.minutes} min`);
    const signals = [...container.querySelectorAll('.map-signal')];
    expect(signals.map((signal) => signal.getAttribute('href'))).toEqual(
      incidents.map(({ id }) => incidentHref(id)),
    );
    expect(signals[0]).toHaveAttribute('data-resolved', 'false');
    await expectNoAxeViolations(container);
    unmount();

    const { container: later } = render(<BugHunt store={storeWithSolved([incident])} />);
    expect(screen.getByRole('link', { name: new RegExp(incident.title) })).toHaveTextContent(
      'Best: 80/100',
    );
    expect(later.querySelector('.map-signal')).toHaveAttribute('data-resolved', 'true');
    await expectNoAxeViolations(later);
  });

  it('congratulates the player when nothing is left', () => {
    render(<BugHunt store={storeWithSolved(recordings)} />);
    expect(screen.getByText(/solved every bug/)).toBeInTheDocument();
  });
});

describe('inside a galaxy', () => {
  it('links to every Level with its difficulty and best score, and passes axe', async () => {
    const solved = required(homeLevels[0], 'a Level');
    const { container } = render(<BugHunt store={storeWithSolved([solved])} />);
    goTo(galaxyHref('javascript'));
    expect(screen.getByText(`1 of ${homeLevels.length} solved`)).toBeInTheDocument();
    for (const level of homeLevels) {
      const row = required(document.getElementById(`star-${level.id}`), `a row for ${level.id}`);
      expect(row).toHaveAttribute('href', levelHref(level.id));
      expect(row).toHaveTextContent(level.difficulty);
      expect(row).toHaveTextContent(level === solved ? 'Best: 80/100' : 'Not solved');
    }
    await expectNoAxeViolations(container);
  });

  it('explains the difficulties and counts the lit stars of each', () => {
    const solved = required(homeLevels[0], 'a Level');
    render(<BugHunt store={storeWithSolved([solved])} />);
    goTo(galaxyHref('javascript'));
    const key = screen.getByRole('list', { name: 'Stars by difficulty' });
    const total = homeLevels.filter((level) => level.difficulty === solved.difficulty).length;
    expect(key).toHaveTextContent(`${solved.difficulty}1 of ${total} solved`);
  });

  it('zooms to a constellation and back', async () => {
    const user = userEvent.setup();
    render(<BugHunt store={inMemoryStore()} />);
    goTo(galaxyHref('javascript'));
    const zoom = screen.getByRole('button', { name: 'Zoom to Async' });
    await user.click(zoom);
    expect(zoom).toHaveAttribute('aria-pressed', 'true');
    await user.click(zoom);
    expect(zoom).toHaveAttribute('aria-pressed', 'false');
  });

  it('returns the keyboard to the star the player came back from', () => {
    const level = required(homeLevels[0], 'a Level');
    render(<BugHunt store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    goTo(galaxyHref('javascript'));
    expect(document.getElementById(`star-${level.id}`)).toHaveFocus();
  });

  it('starts at the top after a first solve, where the map shows the star lighting up', async () => {
    const level = required(homeLevels[0], 'a Level');
    render(<BugHunt store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    await guessLine(
      userEvent,
      screen.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}: `) }),
    );
    const rightFix = required(
      level.fixes.find((fix) => fix.correct),
      'a correct Fix option',
    );
    await userEvent.click(screen.getByText(rightFix.summary));
    goTo(galaxyHref('javascript'));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('goes back to the star only straight after its Level', () => {
    const level = required(homeLevels[0], 'a Level');
    render(<BugHunt store={inMemoryStore()} />);
    goTo(levelHref(level.id));
    goTo(galaxyHref('javascript'));
    expect(document.getElementById(`star-${level.id}`)).toHaveFocus();

    goTo(universeHref);
    goTo(galaxyHref('javascript'));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('starts at the top with the heading focused, and so does going back', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    render(<BugHunt store={storeWithSolved(homeLevels.slice(0, 1))} />);
    for (const [href, name] of [
      [galaxyHref('javascript'), 'JavaScript & TypeScript'],
      [universeHref, 'Bug Hunt'],
    ] as const) {
      scrollTo.mockClear();
      goTo(href);
      expect(screen.getByRole('heading', { level: 1, name })).toHaveFocus();
      expect(scrollTo).toHaveBeenCalledWith(0, 0);
    }
    scrollTo.mockClear();
    goTo(galaxyHref('python'));
    goTo(universeHref);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('flies to a star before opening it when motion is on', async () => {
    turnMotionOn();
    const user = userEvent.setup();
    const level = required(homeLevels[0], 'a Level');
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    goTo(galaxyHref('javascript'));
    await user.click(
      required(document.getElementById(`star-${level.id}`), 'the row for the Level'),
    );
    expect(currentAddress()).toBe(galaxyHref('javascript'));
    expect(container.querySelector('.starlight--rising')).toBeInTheDocument();
    await waitFor(() => expect(currentAddress()).toBe(levelHref(level.id)), { timeout: 3000 });
    expect(container.querySelector('.starlight--fading')).toBeInTheDocument();
  });

  it('opens a Level without the light of a star when nobody flew there', () => {
    turnMotionOn();
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    goTo(levelHref(required(homeLevels[0], 'a Level').id));
    expect(container.querySelector('.starlight')).not.toBeInTheDocument();
  });

  it('still opens the Level when the view is reset on the way there', async () => {
    turnMotionOn();
    const user = userEvent.setup();
    const level = required(homeLevels[0], 'a Level');
    render(<BugHunt store={inMemoryStore()} />);
    goTo(galaxyHref('javascript'));
    await user.click(
      required(document.getElementById(`star-${level.id}`), 'the row for the Level'),
    );
    await user.click(screen.getByRole('button', { name: 'Fit the view again' }));
    await waitFor(() => expect(currentAddress()).toBe(levelHref(level.id)), { timeout: 3000 });
  });

  it('forgets a flight when the player goes somewhere else', async () => {
    turnMotionOn();
    const user = userEvent.setup();
    const level = required(homeLevels[0], 'a Level');
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    const map = required(container.querySelector('.galaxy-map'), 'the map');
    goTo(galaxyHref('javascript'));
    await user.click(
      required(document.getElementById(`star-${level.id}`), 'the row for the Level'),
    );
    expect(map).toHaveAttribute('data-view', 'star');
    goTo(universeHref);
    expect(map).toHaveAttribute('data-view', 'universe');
    goTo(galaxyHref('javascript'));
    expect(map).toHaveAttribute('data-view', 'galaxy');
  });

  it('suggests a star in the next galaxy once this one is finished', () => {
    render(<BugHunt store={storeWithSolved(homeLevels)} />);
    goTo(galaxyHref('javascript'));
    const suggested = screen.getByRole('link', { name: /Next up/ }).getAttribute('href');
    const javaHrefs = recordings
      .filter(({ language }) => language === 'java')
      .map(({ id }) => levelHref(id));
    expect(javaHrefs).toContain(suggested);
  });
});

describe('galaxies without Levels', () => {
  it('jokes about a price, then admits there is nothing there', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    goTo(galaxyHref('python'));
    const dialog = within(screen.getByRole('dialog', { name: 'Python Premium' }));
    expect(dialog.getByText(/This is a joke/)).toBeInTheDocument();
    expect(dialog.queryByRole('textbox')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(dialog.getByRole('button', { name: 'Take my money' }));
    expect(screen.getByRole('dialog', { name: 'It doesn’t exist yet' })).toBeInTheDocument();
    expect(dialog.getByText(/There are no Python levels yet/)).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(dialog.getByRole('button', { name: 'Back to the map' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('offers to travel to Java after the last star of the first galaxy', async () => {
    const user = userEvent.setup();
    const last = required(homeLevels[0], 'a Level');
    const store = storeWithSolved(homeLevels.slice(1));
    render(<BugHunt store={store} />);
    goTo(levelHref(last.id));
    await guessLine(
      user,
      screen.getByRole('button', { name: new RegExp(`^Line ${last.fault.line}: `) }),
    );
    const rightFix = required(
      last.fixes.find((fix) => fix.correct),
      'a correct Fix option',
    );
    await user.click(screen.getByText(rightFix.summary));
    expect(screen.getByRole('link', { name: /Go to Java/ })).toHaveAttribute(
      'href',
      galaxyHref('java'),
    );
  });

  it('has Java open for someone who has solved nothing', async () => {
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    expect(screen.getByRole('link', { name: /^Java\s*0 of \d+ solved$/ })).toBeInTheDocument();
    goTo(galaxyHref('java'));
    expect(screen.getByRole('heading', { name: 'Java' })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    goTo(levelHref(javaLevel.id));
    expect(screen.getByRole('link', { name: '← Java' })).toHaveAttribute(
      'href',
      galaxyHref('java'),
    );
  });
});

describe('resetting progress', () => {
  it('puts out every star, for good', async () => {
    const user = userEvent.setup();
    const store = storeWithSolved(homeLevels);
    const { container } = render(<BugHunt store={store} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    expect(screen.getByRole('dialog', { name: 'Reset your progress?' })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Your progress is reset.')).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    cleanup();
    render(<BugHunt store={store} />);
    expect(
      screen.getByRole('link', { name: /JavaScript & TypeScript\s*0 of/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset my progress' })).not.toBeInTheDocument();
  });

  it('changes nothing when the player backs out', async () => {
    const user = userEvent.setup();
    render(<BugHunt store={storeWithSolved(homeLevels.slice(0, 1))} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Keep my progress' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /JavaScript & TypeScript\s*1 of/ }),
    ).toBeInTheDocument();
  });

  it('forgets lessons read, even when nothing else has been done', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    markRead(store, 'remainders', true);
    render(<BugHunt store={store} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(loadRead(store)).toEqual([]);
  });

  it('forgets an unfinished incident, even when nothing else has been done', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    const incident = await loadIncident(required(incidents[0], 'an incident').id);
    saveCaseFile(store, incident, { actions: [], notes: 'Vans?' });
    render(<BugHunt store={store} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(startedIncidentIds(store)).toEqual([]);
  });

  it('forgets labs and their runs, even when nothing else has been done', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    saveSolvedBlueprint(store, 'ticket-sale');
    render(<BugHunt store={store} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(loadSolvedBlueprints(store)).toEqual([]);
  });

  it('marks problems as unsolved and tells the page, even when no star is lit', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    saveSolved(store, 'every-page');
    const onReset = vi.fn(() => expect(loadSolved(store)).toEqual([]));
    render(<BugHunt store={store} onReset={onReset} />);
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});

describe('admin view', () => {
  it('says so when the smoothness test has nothing to time', async () => {
    const user = userEvent.setup();
    const { container } = render(<BugHunt store={inMemoryStore()} />);
    goTo(adminHref);
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    try {
      await user.click(await screen.findByRole('button', { name: 'Test the map' }));
      expect(screen.getByText('Testing…')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(12_000));
      expect(screen.getByText(/couldn’t draw the map/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    await expectNoAxeViolations(container);
  });
});

describe('progress from the player’s account', () => {
  it('lights stars once it is in the store', () => {
    const store = inMemoryStore();
    const { rerender } = render(<BugHunt store={store} storeVersion={0} />);
    expect(screen.getByRole('link', { name: /TypeScript\s*0 of/ })).toBeInTheDocument();

    persistBestScores(store, Object.fromEntries(homeLevels.slice(1).map(({ id }) => [id, 80])));
    rerender(<BugHunt store={store} storeVersion={1} />);
    expect(
      screen.getByRole('link', { name: new RegExp(`TypeScript\\s*${homeLevels.length - 1} of`) }),
    ).toBeInTheDocument();
  });
});
