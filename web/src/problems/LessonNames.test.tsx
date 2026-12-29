// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { findLesson } from '../catalog/lessons.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { LessonNames } from './LessonNames.tsx';

afterEach(cleanup);

it('leads to each lesson in the reader’s language if there is one, under the same name', async () => {
  const lessons = ['variables', 'closures'].map((id) => required(findLesson(id), id));
  const { container } = render(
    <p>
      Read <LessonNames lessons={lessons} language="java" />.
    </p>,
  );
  expect(container).toHaveTextContent('Read Variables and types and Closures.');
  const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
  expect(links).toEqual(['/lessons/java-variables', '/lessons/closures']);
  await expectNoAxeViolations(container);
});
