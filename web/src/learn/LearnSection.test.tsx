// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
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
    const { container } = render(<LearnSection />);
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
    const { container } = render(<LearnSection track="java" />);
    expect(screen.getByRole('heading', { name: 'Java' })).toHaveFocus();
    const links = within(screen.getByRole('list')).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      lessonsIn('java').map(({ id }) => lessonHref(id)),
    );
    await expectNoAxeViolations(container);
  });

  it('splits a track into stages and says what a lesson builds on', async () => {
    const { container } = render(<LearnSection track="math" />);
    const stage = within(screen.getByRole('region', { name: 'Everyday numbers' }));
    expect(stage.getByText(/^Spot the number and condition bugs/)).toBeInTheDocument();
    expect(stage.getByRole('link', { name: /^Decimals/ })).toHaveTextContent(
      'Uses Remainders and Binary',
    );
    await expectNoAxeViolations(container);
  });
});
