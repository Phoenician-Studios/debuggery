// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { lessonHref, pathHref, problemHref, topicsHref, trackHref } from '../addresses/hrefs.ts';
import { lessonsIn } from '../catalog/lessons.ts';
import { trackIds } from '../subjects/trackIds.ts';
import { findTrack } from '../subjects/tracks.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import LearnSection from './LearnSection.tsx';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '');
});

describe('Learn', () => {
  it('has a way into every track, with how much there is to read', async () => {
    const { container } = render(<LearnSection store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Learn' })).toHaveFocus();
    for (const id of trackIds) {
      const card = screen.getByRole('link', {
        name: new RegExp(`^${findTrack(id).name}\\s.*\\smin`),
      });
      expect(card).toHaveAttribute('href', trackHref(id));
      expect(card).toHaveTextContent(`${lessonsIn(id).length} lessons · `);
    }
    expect(screen.getByRole('link', { name: /^Data structures and algorithms/ })).toHaveAttribute(
      'href',
      topicsHref('dsa'),
    );
    expect(screen.getByRole('link', { name: /^Big O/ })).toHaveAttribute(
      'href',
      topicsHref('big-o'),
    );
    await expectNoAxeViolations(container);
  });

  it('has the Paths above the categories, whatever somebody looks up', async () => {
    const store = inMemoryStore();
    markRead(store, 'debug-reproduce', true);
    render(<LearnSection store={store} />);
    const onCall = () =>
      within(screen.getByRole('region', { name: 'Paths' })).getAllByRole('link')[0];
    expect(onCall()).toHaveAttribute('href', pathHref('on-call'));
    expect(onCall()).toHaveTextContent(/1 of 22 done/);
    await userEvent.type(screen.getByRole('searchbox'), 'closures');
    expect(onCall()).toBeInTheDocument();
  });

  it('lists the categories, with the parts of each one a click away', async () => {
    const store = inMemoryStore();
    render(<LearnSection store={store} />);
    const names = screen.getAllByRole('heading', { level: 2 }).map((each) => each.textContent);
    expect(names).toEqual([
      'Paths',
      'Debugging and code review',
      'Languages',
      'Data structures and algorithms',
      'Frameworks',
      'SQL and databases',
      'System design',
      'Software architecture',
      'Math',
      'AI engineering',
    ]);
    const hrefIn = (category: string, link: string) =>
      within(screen.getByRole('region', { name: category }))
        .getByRole('link', { name: link })
        .getAttribute('href');
    expect(hrefIn('Languages', 'Data structures in Java')).toBe('/#/dsa/java');
    expect(hrefIn('Data structures and algorithms', 'Hash maps')).toBe('/dsa/hash-map');
    expect(hrefIn('Data structures and algorithms', 'Recursion')).toBe(lessonHref('recursion'));
    expect(hrefIn('Data structures and algorithms', 'Python')).toBe('/#/dsa/python');
    expect(hrefIn('SQL and databases', 'Finding rows fast Intermediate')).toBe(
      trackHref('databases', 'finding-rows-fast'),
    );
  });

  it.each([
    ['java', 'Java'],
    ['python', 'Python'],
  ] as const)("shows %s's data structures on its page", (track, name) => {
    render(<LearnSection track={track} store={inMemoryStore()} />);
    const topics = within(
      screen.getByRole('region', { name: `Data structures and algorithms in ${name}` }),
    );
    expect(topics.getByRole('link', { name: 'Hash maps' })).toHaveAttribute(
      'href',
      `/dsa/hash-map#${track}`,
    );
    expect(topics.queryByRole('link', { name: 'Recursion' })).not.toBeInTheDocument();
  });

  it('says where to start, and later where the reader stopped', () => {
    const store = inMemoryStore();
    const first = required(lessonsIn('javascript')[0], 'a first lesson');
    render(<LearnSection store={store} />);
    expect(
      screen.getByRole('link', { name: new RegExp(`^Start with ${first.title}`) }),
    ).toHaveAttribute('href', lessonHref(first.id));
    cleanup();

    const [read, next] = lessonsIn('java');
    markRead(store, required(read, 'a lesson').id, true);
    render(<LearnSection store={store} />);
    expect(screen.getByText('You were reading Java.')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: new RegExp(`^Continue with ${next?.title}`) }),
    ).toHaveAttribute('href', lessonHref(required(next, 'a second lesson').id));
    expect(screen.queryByRole('link', { name: /^Start with/ })).not.toBeInTheDocument();
  });

  it('finds a page by the name people know it by, and keeps the search for the way back', async () => {
    const user = userEvent.setup();
    const { container } = render(<LearnSection store={inMemoryStore()} />);
    await user.type(screen.getByRole('searchbox', { name: 'Look something up' }), 'idempotency');
    const finder = within(screen.getByRole('search'));
    expect(finder.getByRole('link', { name: /^Idempotency/ })).toHaveAttribute(
      'href',
      lessonHref('system-idempotency'),
    );
    expect(finder.getByRole('status')).toHaveTextContent(/^\d+ pages$/);
    await expectNoAxeViolations(container);
    cleanup();

    render(<LearnSection store={inMemoryStore()} />);
    const box = screen.getByRole('searchbox');
    expect(box).toHaveValue('idempotency');
    await user.clear(box);
    await user.type(box, 'zebra');
    expect(within(screen.getByRole('search')).getByRole('status')).toHaveTextContent(
      /^Nothing about that yet/,
    );
    expect(within(screen.getByRole('search')).queryByRole('link')).not.toBeInTheDocument();
  });

  it('finds a problem by its pattern, and keeps the name to itself', async () => {
    const user = userEvent.setup();
    const { container } = render(<LearnSection store={inMemoryStore()} />);
    await user.type(screen.getByRole('searchbox', { name: 'Look something up' }), 'debounce');
    const finder = within(screen.getByRole('search'));
    expect(finder.getByRole('link', { name: /^Wait until the typing stops/ })).toHaveAttribute(
      'href',
      problemHref('search-as-you-type'),
    );
    expect(finder.getByRole('status')).toHaveTextContent(/1 problem$/);
    expect(finder.queryByText(/debounc/i)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('points every subject at the depth the reader chose, and remembers it', async () => {
    const user = userEvent.setup();
    const store = inMemoryStore();
    const { container } = render(<LearnSection store={store} />);
    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Advanced' }));

    const math = screen.getByRole('link', { name: /^Math/ });
    expect(math).toHaveAttribute('href', trackHref('math', 'systems-and-models'));
    expect(math).toHaveTextContent('First: Queueing: why busy servers slow down');
    expect(screen.getByRole('link', { name: /^Big O/ })).toHaveTextContent(
      'Nothing under Advanced yet',
    );
    // It stays, or the choice would jump away from under the pointer.
    expect(screen.getByRole('link', { name: /^Start with/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
    cleanup();

    render(<LearnSection store={store} />);
    expect(screen.getByRole('radio', { name: 'Advanced' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'All' }));
    expect(screen.getByRole('link', { name: /^Math/ })).toHaveAttribute('href', trackHref('math'));
  });

  it('names the next unread lesson at that depth', async () => {
    const store = inMemoryStore();
    markRead(store, 'math-queues', true);
    render(<LearnSection store={store} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Advanced' }));
    expect(screen.getByRole('link', { name: /^Math/ })).toHaveTextContent(
      /Next: A\/B tests and sampling.* 1 read$/,
    );
  });

  it('says which subject to read first', () => {
    render(<LearnSection store={inMemoryStore()} />);
    expect(screen.getByRole('link', { name: /^Spring Boot/ })).toHaveTextContent('Builds on Java');
    expect(screen.getByRole('link', { name: /^Java[^S].*\smin/ })).not.toHaveTextContent(
      'Builds on',
    );
  });

  it("lists one track's lessons in order", async () => {
    const { container } = render(<LearnSection track="java" store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Java' })).toHaveFocus();
    const lessons = lessonsIn('java').map(({ id }) => lessonHref(id));
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href') ?? '');
    // The first one is the button at the top.
    expect(links.filter((href) => lessons.includes(href)).slice(1)).toEqual(lessons);
    await expectNoAxeViolations(container);
  });

  it('splits a track into stages and says what a lesson builds on', async () => {
    const { container } = render(<LearnSection track="math" store={inMemoryStore()} />);
    const stage = within(screen.getByRole('region', { name: 'Everyday numbers' }));
    expect(stage.getByText(/^Spot the number and condition bugs/)).toBeInTheDocument();
    expect(stage.getByRole('link', { name: /^Floating-point numbers/ })).toHaveTextContent(
      'Uses Remainders and modulo and Binary numbers',
    );
    await expectNoAxeViolations(container);
  });

  it('shows the five steps on the system design track, with the lesson that uses them', async () => {
    const { container } = render(<LearnSection track="system-design" store={inMemoryStore()} />);
    expect(screen.getByRole('link', { name: 'Design a news feed' })).toBeInTheDocument();
    const steps = screen.getByRole('region', { name: 'Five steps for any design' });
    expect(within(steps).getAllByRole('listitem')).toHaveLength(5);
    expect(
      within(steps).getByRole('link', { name: 'See one design go through all five' }),
    ).toHaveAttribute('href', lessonHref('system-five-steps'));
    const [, , apiAndData] = within(steps).getAllByRole('listitem');
    expect(
      within(apiAndData as HTMLElement).getByRole('link', { name: 'API design' }),
    ).toHaveAttribute('href', lessonHref('system-api-design'));
    await expectNoAxeViolations(container);
  });

  it('opens at the stage in the address, and goes to another when asked', async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    render(<LearnSection track="math" stage="chance" store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Chance' })).toHaveFocus();

    const stages = within(screen.getByRole('navigation', { name: 'Stages' }));
    const measuring = stages.getByRole('link', { name: /^Measuring/ });
    expect(measuring).toHaveAttribute('href', trackHref('math', 'measuring'));
    expect(measuring).toHaveTextContent('Intermediate · 3 lessons');
    await userEvent.click(measuring);
    expect(screen.getByRole('heading', { name: 'Measuring' })).toHaveFocus();
  });

  it('stays at the top for a stage that is not there', () => {
    render(<LearnSection track="math" stage="removed" store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Math' })).toHaveFocus();
  });

  it('shows what has been read and offers the first lesson that has not', async () => {
    const store = inMemoryStore();
    const [first, second, third] = lessonsIn('java');
    render(<LearnSection track="java" store={store} />);
    expect(screen.getByRole('link', { name: `Start with ${first?.title} →` })).toBeInTheDocument();
    cleanup();

    markRead(store, required(first, 'a lesson').id, true);
    markRead(store, required(third, 'a third lesson').id, true);
    const { container } = render(<LearnSection track="java" store={store} />);
    expect(screen.getByRole('link', { name: `Continue with ${second?.title} →` })).toHaveAttribute(
      'href',
      lessonHref(required(second, 'a second lesson').id),
    );
    expect(screen.getAllByText('Read')).toHaveLength(2);
    await expectNoAxeViolations(container);
    cleanup();

    const learn = render(<LearnSection store={store} />);
    expect(screen.getByRole('link', { name: /^Java.* 2 read$/ })).toBeInTheDocument();
    expect(learn.container.querySelectorAll('.constellation .is-lit')).toHaveLength(2);
    await expectNoAxeViolations(learn.container);
  });

  it('has nothing to continue with once every lesson is read', () => {
    const store = inMemoryStore();
    for (const { id } of lessonsIn('angular')) markRead(store, id, true);
    render(<LearnSection track="angular" store={store} />);
    expect(screen.queryByRole('link', { name: /^(Start|Continue) with/ })).not.toBeInTheDocument();
  });
});
