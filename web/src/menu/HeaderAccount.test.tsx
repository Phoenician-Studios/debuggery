// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { Session } from '../account/session.ts';
import { HeaderAccount } from './HeaderAccount.tsx';

const signedOut: Session = { signInWith: ['github'], player: null };
const withBoth: Session = { signInWith: ['github', 'google'], player: null };
const signedIn: Session = {
  signInWith: ['github'],
  player: { id: 42, username: 'mira-dev', signedUpAt: '2026-12-01' },
};

afterEach(cleanup);

describe('HeaderAccount', () => {
  it('signs in with a form that posts to the API', async () => {
    const { container } = render(
      <HeaderAccount address="/#/" session={signedOut} isWorkspace={false} />,
    );

    const form = screen.getByRole('button', { name: 'Sign in with GitHub' }).closest('form');
    expect(form).toHaveAttribute('action', '/api/sign-in');
    expect(form).toHaveAttribute('method', 'post');
    await expectNoAxeViolations(container);
  });

  it('posts straight to Google when that’s all the site has', () => {
    render(
      <HeaderAccount
        address="/#/"
        session={{ signInWith: ['google'], player: null }}
        isWorkspace={false}
      />,
    );
    const form = screen.getByRole('button', { name: 'Sign in with Google' }).closest('form');
    expect(form).toHaveAttribute('action', '/api/sign-in/google');
  });

  it('opens a choice when there’s more than one way, and both lead back to the lesson', async () => {
    const { container } = render(
      <HeaderAccount address="/lessons/java-arrays" session={withBoth} isWorkspace={false} />,
    );

    const choices = container.querySelector('[popover]');
    expect(screen.getByRole('button', { name: 'Sign in' })).toHaveAttribute(
      'popovertarget',
      choices?.id,
    );
    const form = choices?.querySelector('form') ?? undefined;
    expect(new FormData(form).get('page')).toBe('/lessons/java-arrays');
    expect(
      [...(form?.querySelectorAll('button') ?? [])].map((button) => [
        button.textContent,
        button.getAttribute('formaction'),
      ]),
    ).toEqual([
      ['Sign in with GitHub', '/api/sign-in'],
      ['Sign in with Google', '/api/sign-in/google'],
    ]);
    await expectNoAxeViolations(container);
  });

  it.each([
    ['a lesson with a page of its own', '/lessons/java-arrays', '/lessons/java-arrays'],
    ['any other page', '/#/lessons/sorting', null],
  ])('says where to come back to from %s', (_, address, page) => {
    render(<HeaderAccount address={address} session={signedOut} isWorkspace={false} />);
    const form = screen.getByRole('button').closest('form') ?? undefined;
    expect(new FormData(form).get('page')).toBe(page);
  });

  it.each([false, true])(
    'links who is signed in to Progress, workspace: %s',
    async (isWorkspace) => {
      const { container } = render(
        <HeaderAccount address="/#/" session={signedIn} isWorkspace={isWorkspace} />,
      );

      const player = screen.getByRole('link', { name: 'Signed in as mira-dev' });
      expect(player).toHaveAttribute('href', '/#/progress');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      await expectNoAxeViolations(container);
    },
  );

  it.each([
    ['the site has no sign-in', { signInWith: [], player: null }, false],
    ['the API has not answered', null, false],
    ['something to solve is open', signedOut, true],
  ])('shows nothing when %s', async (_, session, isWorkspace) => {
    const { container } = render(
      <HeaderAccount address="/#/" session={session} isWorkspace={isWorkspace} />,
    );

    expect(container).toBeEmptyDOMElement();
    await expectNoAxeViolations(container);
  });
});
