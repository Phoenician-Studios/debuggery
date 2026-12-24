// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { interviewPlanHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { SiteFooter } from './SiteFooter.tsx';

afterEach(cleanup);

it('links to the feedback form, with the page it was opened from', async () => {
  const { container } = render(<SiteFooter address="/#/lessons/closures" hasPlan={false} />);
  expect(screen.getByRole('link', { name: 'Feedback' })).toHaveAttribute(
    'href',
    '/#/feedback/lessons/closures',
  );
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/#/privacy');
  await expectNoAxeViolations(container);
});

it.each([
  '/#/bug-hunt',
  '/#/galaxy/java',
  '/#/bug-hunt/pagination-gap',
  '/#/incidents/charged-twice',
])('stays away from %s', (address) => {
  const { container } = render(<SiteFooter address={address} hasPlan={false} />);
  expect(container).toBeEmptyDOMElement();
});

it.each(['/#/lessons/closures', '/#/bug-hunt/pagination-gap', '/#/problems/connect-once'])(
  'leads from the end of %s back to the plan',
  async (address) => {
    const { container } = render(<SiteFooter address={address} hasPlan />);
    expect(screen.getByRole('link', { name: 'Back to your plan' })).toHaveAttribute(
      'href',
      interviewPlanHref,
    );
    await expectNoAxeViolations(container);
  },
);

it.each(['/#/bug-hunt', interviewPlanHref])('doesn’t lead to the plan from %s', (address) => {
  render(<SiteFooter address={address} hasPlan />);
  expect(screen.queryByRole('link', { name: 'Back to your plan' })).not.toBeInTheDocument();
});
