// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { interviewPlanHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { SiteFooter } from './SiteFooter.tsx';

const bugHuntHref = '/#/bugs';

afterEach(cleanup);

const linksIn = (container: HTMLElement) =>
  [...container.querySelectorAll('a')].map((link) => [link.textContent, link.getAttribute('href')]);

it('links to every section, and to Bug Hunt the way the player left it', async () => {
  const { container } = render(
    <SiteFooter address="/lessons/closures" bugHuntHref={bugHuntHref} hasPlan={false} />,
  );
  expect(linksIn(container)).toEqual([
    ['Bug Hunt', '/#/bugs'],
    ['Incidents', '/#/incidents'],
    ['Code review', '/#/reviews'],
    ['Problems', '/#/problems'],
    ['Labs', '/#/labs'],
    ['Lessons', '/#/learn'],
    ['Data structures and algorithms', '/#/dsa'],
    ['Interview practice', '/#/interviews'],
    ['Progress', '/#/progress'],
    ['Settings', '/#/settings'],
    ['Feedback', '/#/feedback/lessons/closures'],
    ['Privacy', '/#/privacy'],
  ]);
  await expectNoAxeViolations(container);
});

it.each([
  '/#/bug-hunt',
  '/#/galaxy/java',
  '/#/bug-hunt/pagination-gap',
  '/incidents/charged-twice',
])('stays away from %s', (address) => {
  const { container } = render(
    <SiteFooter address={address} bugHuntHref={bugHuntHref} hasPlan={false} />,
  );
  expect(container).toBeEmptyDOMElement();
});

it.each(['/lessons/closures', '/#/bug-hunt/pagination-gap', '/problems/connect-once'])(
  'leads from the end of %s back to the plan',
  async (address) => {
    const { container } = render(
      <SiteFooter address={address} bugHuntHref={bugHuntHref} hasPlan />,
    );
    expect(linksIn(container)[0]).toEqual(['Back to your plan', interviewPlanHref]);
    await expectNoAxeViolations(container);
  },
);

it('shows only the way back to the plan where the player is working', () => {
  const { container } = render(
    <SiteFooter address="/#/bug-hunt/pagination-gap" bugHuntHref={bugHuntHref} hasPlan />,
  );
  expect(linksIn(container)).toHaveLength(1);
});

it.each(['/#/bug-hunt', interviewPlanHref])('doesn’t lead to the plan from %s', (address) => {
  render(<SiteFooter address={address} bugHuntHref={bugHuntHref} hasPlan />);
  expect(screen.queryByRole('link', { name: 'Back to your plan' })).not.toBeInTheDocument();
});
