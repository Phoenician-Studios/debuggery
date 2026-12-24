// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { SiteFooter } from './SiteFooter.tsx';

afterEach(cleanup);

it('links to the feedback form, with the page it was opened from', async () => {
  const { container } = render(<SiteFooter hash="#/lessons/closures" />);
  expect(screen.getByRole('link', { name: 'Feedback' })).toHaveAttribute(
    'href',
    '#/feedback/lessons/closures',
  );
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '#/privacy');
  await expectNoAxeViolations(container);
});

it.each(['#/bug-hunt', '#/galaxy/java', '#/bug-hunt/pagination-gap', '#/incidents/charged-twice'])(
  'stays away from %s',
  (hash) => {
    const { container } = render(<SiteFooter hash={hash} />);
    expect(container).toBeEmptyDOMElement();
  },
);
