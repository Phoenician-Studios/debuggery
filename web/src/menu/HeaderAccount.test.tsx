// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { HeaderAccount } from './HeaderAccount.tsx';

const signedOut = { signInAvailable: true, player: null };
const signedIn = {
  signInAvailable: true,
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
    ['the site has no sign-in', { signInAvailable: false, player: null }, false],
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
