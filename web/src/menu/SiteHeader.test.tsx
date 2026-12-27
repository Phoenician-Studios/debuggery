// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { interviewPlanHref, lessonHref, universeHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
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

describe('the menu', () => {
  /** The links behind a button. jsdom keeps every popover hidden, so this shows it. */
  const panelOf = (name: string) => {
    const opener = screen.getByRole('button', { name });
    const id = required(opener.getAttribute('popovertarget'), 'a panel to open');
    const panel = required(document.getElementById(id), 'the panel');
    panel.style.display = 'block';
    return panel;
  };
  const linksIn = (panel: HTMLElement) =>
    within(panel)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));

  it('has everything there is to solve behind Practice', async () => {
    const { container } = open(lessonHref('closures'), false);
    expect(linksIn(panelOf('Practice'))).toEqual([
      universeHref,
      '/#/incidents',
      '/#/reviews',
      '/#/problems',
      '/#/labs',
    ]);
    await expectNoAxeViolations(container);
  });

  it('has the pages about the site behind More, and both forms know where it came from', async () => {
    const { container } = open(lessonHref('closures'), false);
    expect(linksIn(panelOf('More'))).toEqual([
      '/#/settings',
      '/#/support/lessons/closures',
      '/#/feedback/lessons/closures',
      '/#/privacy',
    ]);
    await expectNoAxeViolations(container);
  });

  it('closes when a link in it is followed, and not when the space around one is clicked', () => {
    open(universeHref, false);
    const panel = panelOf('Practice');
    const hidePopover = vi.fn();
    panel.hidePopover = hidePopover;
    fireEvent.click(panel);
    expect(hidePopover).not.toHaveBeenCalled();
    fireEvent.click(within(panel).getByText('Incidents'));
    expect(hidePopover).toHaveBeenCalledOnce();
  });
});
