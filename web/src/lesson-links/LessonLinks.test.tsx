// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { findLesson } from '../catalog/lessons.ts';
import { LessonLinks } from './LessonLinks.tsx';
import { markRead } from './readLessons.ts';

afterEach(cleanup);

describe('LessonLinks', () => {
  it('says how long each lesson takes, and which ones were read', async () => {
    const store = inMemoryStore();
    markRead(store, 'references', true);
    const { container } = render(<LessonLinks lessonIds={['references', 'this']} store={store} />);
    expect(screen.getByRole('heading', { name: 'The lessons behind it' })).toBeInTheDocument();
    const [read, unread] = screen.getAllByRole('listitem');
    expect(read).toHaveTextContent(/JavaScript and TypeScript · \d+ min · read$/);
    expect(unread).toHaveTextContent(/ · \d+ min$/);
    expect(
      screen.getByRole('link', { name: required(findLesson('this'), 'the lesson').title }),
    ).toHaveAttribute('href', '/lessons/this');
    await expectNoAxeViolations(container);
  });

  it('shows nothing when no lesson explains it', () => {
    const { container } = render(<LessonLinks lessonIds={[]} store={inMemoryStore()} />);
    expect(container).toBeEmptyDOMElement();
  });
});

it('only links Levels to lessons that exist', () => {
  const unknown = recordings.flatMap(({ lessons }) => lessons.filter((id) => !findLesson(id)));
  expect(unknown).toEqual([]);
});
