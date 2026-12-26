// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { Session } from '../account/session.ts';
import { HeaderAccount } from './HeaderAccount.tsx';

const signedOut: Session = { signInWith: ['github'], player: null };
const withBoth: Session = { signInWith: ['github', 'google'], player: null };
const signedIn: Session = {
  signInWith: ['github'],
  player: { id: 42, username: 'mira-dev', signedUpAt: '2026-12-01' },
};

interface Shown {
  address?: string;
  session: Session | null;
  isWorkspace?: boolean;
  signOut?: () => Promise<boolean>;
}

const header = ({
  address = '/#/',
  session,
  isWorkspace = false,
  signOut = async () => true,
}: Shown) => (
  <HeaderAccount address={address} account={{ session, signOut }} isWorkspace={isWorkspace} />
);

afterEach(cleanup);

describe('HeaderAccount', () => {
  it('signs in with a form that posts to the API', async () => {
    const { container } = render(header({ session: signedOut }));

    const form = screen.getByRole('button', { name: 'Sign in with GitHub' }).closest('form');
    expect(form).toHaveAttribute('action', '/api/sign-in');
    expect(form).toHaveAttribute('method', 'post');
    await expectNoAxeViolations(container);
  });

  it('posts straight to Google when that’s all the site has', () => {
    render(header({ session: { signInWith: ['google'], player: null } }));
    const form = screen.getByRole('button', { name: 'Sign in with Google' }).closest('form');
    expect(form).toHaveAttribute('action', '/api/sign-in/google');
  });

  it('opens a choice when there’s more than one way, and both lead back to the lesson', async () => {
    const { container } = render(header({ address: '/lessons/java-arrays', session: withBoth }));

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
    ['a lesson', '/lessons/java-arrays', '/lessons/java-arrays'],
    ['any other page', '/#/learn', null],
  ])('says where to come back to from %s', (_, address, page) => {
    render(header({ address, session: signedOut }));
    const form = screen.getByRole('button').closest('form') ?? undefined;
    expect(new FormData(form).get('page')).toBe(page);
  });

  it.each([false, true])(
    'opens a menu from the name of who is signed in, workspace: %s',
    async (isWorkspace) => {
      const { container } = render(header({ session: signedIn, isWorkspace }));

      const opener = screen.getByRole('button', { name: 'Signed in as mira-dev' });
      expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
      const menu = openMenu(container);
      expect(opener).toHaveAttribute('popovertarget', menu.id);
      expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Progress' })).toHaveAttribute('href', '/#/progress');
      await expectNoAxeViolations(container);
    },
  );

  it('signs out once, and says so until the menu closes', async () => {
    const signOut = vi.fn(async () => true);
    const { container, rerender } = render(header({ session: signedIn, signOut }));
    const menu = openMenu(container);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeDisabled();
    rerender(header({ session: signedOut, signOut }));

    const message = await screen.findByText(/^You’re signed out\./);
    expect(message).toHaveFocus();
    expect(signOut).toHaveBeenCalledOnce();
    expect(screen.queryByText('mira-dev')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in with GitHub' })).toBeInTheDocument();
    await expectNoAxeViolations(container);

    closeMenu(menu);
    expect(message).not.toBeInTheDocument();
  });

  it('says that it worked where there’s no button to sign in', async () => {
    const { container, rerender } = render(header({ session: signedIn, isWorkspace: true }));
    openMenu(container);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    rerender(header({ session: signedOut, isWorkspace: true }));

    expect(await screen.findByText(/^You’re signed out\./)).toHaveFocus();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says when signing out fails, and lets the player try again', async () => {
    const { container } = render(header({ session: signedIn, signOut: async () => false }));
    const menu = openMenu(container);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    const message = await screen.findByText(/^Signing out didn’t work\./);
    expect(message).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
    await expectNoAxeViolations(container);

    closeMenu(menu);
    expect(message).toBeEmptyDOMElement();
    expect(screen.getByRole('button', { name: 'Signed in as mira-dev' })).toBeInTheDocument();
  });

  it.each([
    ['the site has no sign-in', { signInWith: [], player: null }, false],
    ['the API has not answered', null, false],
    ['something to solve is open', signedOut, true],
  ])('shows nothing when %s', async (_, session, isWorkspace) => {
    const { container } = render(header({ session, isWorkspace }));

    expect(container).toBeEmptyDOMElement();
    await expectNoAxeViolations(container);
  });
});

/** jsdom hides popovers but can't open or close them, so these two do the browser's part. */
function openMenu(container: Element): HTMLElement {
  const menu = container.querySelector<HTMLElement>('[popover]');
  if (!menu) throw new Error('There’s no menu.');
  menu.style.display = 'block';
  return menu;
}

function closeMenu(menu: HTMLElement): void {
  menu.style.display = '';
  fireEvent(menu, Object.assign(createEvent('toggle', menu), { newState: 'closed' }));
}
