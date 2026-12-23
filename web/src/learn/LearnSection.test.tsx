// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { markRead } from '../lessons/readLessons.ts';
import { topicsHref } from '../dsa/dsaRoute.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { findTrack, trackIds } from '../lessons/tracks.ts';
import { lessonHref, trackHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import LearnSection from './LearnSection.tsx';

afterEach(cleanup);

describe('Learn', () => {
  it('has a card for every track, with how much there is to read', async () => {
    const { container } = render(<LearnSection store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Learn' })).toHaveFocus();
    for (const id of trackIds) {
      const card = required(screen.getByText(findTrack(id).name).closest('a'), 'a card');
      expect(card).toHaveAttribute('href', trackHref(id));
      expect(card).toHaveTextContent(`${lessonsIn(id).length} lessons · `);
    }
    expect(screen.getByRole('link', { name: /Data structures/ })).toHaveAttribute(
      'href',
      topicsHref('dsa'),
    );
    expect(screen.getByRole('link', { name: /^Big O/ })).toHaveAttribute(
      'href',
      topicsHref('big-o'),
    );
    await expectNoAxeViolations(container);
  });

  it("lists one track's lessons in order", async () => {
    const { container } = render(<LearnSection track="java" store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { name: 'Java' })).toHaveFocus();
    const links = within(screen.getByRole('list')).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      lessonsIn('java').map(({ id }) => lessonHref(id)),
    );
    await expectNoAxeViolations(container);
  });

  it('splits a track into stages and says what a lesson builds on', async () => {
    const { container } = render(<LearnSection track="math" store={inMemoryStore()} />);
    const stage = within(screen.getByRole('region', { name: 'Everyday numbers' }));
    expect(stage.getByText(/^Spot the number and condition bugs/)).toBeInTheDocument();
    expect(stage.getByRole('link', { name: /^Decimals/ })).toHaveTextContent(
      'Uses Remainders and Binary',
    );
    await expectNoAxeViolations(container);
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
