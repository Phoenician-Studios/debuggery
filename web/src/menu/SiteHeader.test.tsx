// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { universeHref } from '../bug-hunt/useHashRoute.ts';
import { interviewPlanHref, lessonHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { SiteHeader } from './SiteHeader.tsx';

afterEach(cleanup);

const open = (address: string, hasPlan: boolean) =>
  render(
    <SiteHeader
      address={address}
      bugHuntHref={universeHref}
      account={{ session: null, signOut: async () => true }}
      hasPlan={hasPlan}
    />,
  );
const planLink = () => screen.queryByRole('link', { name: 'Interview Plan' });

describe('the way back to the interview plan', () => {
  it('is there for somebody who has a plan', async () => {
    const { container } = open(lessonHref('closures'), true);
    expect(planLink()).toHaveAttribute('href', interviewPlanHref);
    await expectNoAxeViolations(container);
  });

  it.each([
    ['without a plan', lessonHref('closures'), false],
    ['on the plan itself', interviewPlanHref, true],
  ])('isn’t there %s', async (_name, address, hasPlan) => {
    const { container } = open(address, hasPlan);
    expect(planLink()).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
