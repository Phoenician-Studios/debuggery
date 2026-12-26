// @vitest-environment jsdom
import { cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../../../shared/profile.ts';
import { learnHref, profileHref } from '../addresses/hrefs.ts';
import { App } from '../App.tsx';
import { noProgress } from '../progress-sync/browserProgress.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { mira } from '../test/mira.ts';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await Promise.all([import('../profile/ProfileScreen.tsx'), import('../learn/LearnSection.tsx')]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  goTo('');
});

const notChosen: Profile = { chosenName: null, avatar: 'planet' };

/**
 * The site at an address, for a player whose account has this name and avatar. Saving others gets
 * the given status, and `saved` lists what was sent.
 */
function openSite(
  address: string,
  profile: Record<keyof Profile, string | null>,
  saveStatus = 204,
) {
  const saved: unknown[] = [];
  const answers: Record<string, unknown> = {
    '/api/session': { signInWith: ['github'], player: { ...mira, ...profile } },
    '/api/progress': { ...noProgress, playerId: 42, lastResetId: 'first' },
    '/progress-catalog.json': { levels: [], galaxies: [], problems: [] },
  };
  vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
    if (path !== '/api/account/profile') return Response.json(answers[path]);
    saved.push(JSON.parse(String(init?.body)));
    return new Response(null, { status: saveStatus });
  });
  window.history.replaceState(null, '', address);
  return { ...render(<App />), saved };
}

/** The button with the player's name in the header. */
const nameInHeader = (name: string) =>
  screen.findByRole('button', { name: `Signed in as ${name}` });

const avatarIn = (element: HTMLElement) => element.querySelector('img')?.getAttribute('src');

describe('the header', () => {
  it.each([
    ['the name and avatar the player chose', { chosenName: 'Mira', avatar: 'rocket' }, 'Mira'],
    ['the name from GitHub until they choose one', notChosen, 'mira-dev'],
  ])('shows %s', async (_, profile, name) => {
    const { container } = openSite(learnHref, profile);
    const button = await nameInHeader(name);
    expect(avatarIn(button)).toBe(`/avatars/${profile.avatar}.svg`);
    await expectNoAxeViolations(container);
  });

  it('shows an avatar that’s newer than the page', async () => {
    openSite(learnHref, { chosenName: 'Mira', avatar: 'a-new-one' });
    expect(avatarIn(await nameInHeader('Mira'))).toBe('/avatars/a-new-one.svg');
  });
});

const editButton = { name: /name and avatar$/ };
const openForm = async () => userEvent.click(await screen.findByRole('button', editButton));
const nameField = () => screen.findByRole('textbox', { name: 'Name' });
const avatarChoice = (name: string) =>
  within(screen.getByRole('group', { name: 'Avatar' })).getByRole('radio', { name });
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

describe('the form on the profile', () => {
  it('saves a name and an avatar, and the header shows them', async () => {
    const { container, saved } = openSite(profileHref, notChosen);
    await openForm();
    expect(await nameField()).toHaveValue('');
    expect(avatarChoice('Planet')).toBeChecked();
    await expectNoAxeViolations(container);

    await userEvent.type(await nameField(), ' Mira ');
    await userEvent.click(avatarChoice('Rocket'));
    await save();

    const button = await nameInHeader('Mira');
    expect(avatarIn(button)).toBe('/avatars/rocket.svg');
    expect(saved).toEqual([{ chosenName: 'Mira', avatar: 'rocket' }]);
    const message = screen.getByText('Your name and avatar are saved.');
    expect(message).toHaveFocus();
    expect(message).not.toHaveClass('visually-hidden');
    await expectNoAxeViolations(container);
  });

  it.each([
    ['nothing', ''],
    ['only spaces', '   '],
  ])('goes back to the name from GitHub for %s', async (_, typed) => {
    const { saved } = openSite(profileHref, { chosenName: 'Mira', avatar: 'rocket' });
    await openForm();
    const field = await nameField();
    expect(field).toHaveValue('Mira');
    expect(field).toHaveAccessibleDescription(
      'Leave it empty to go by “mira-dev”, your name from GitHub.',
    );
    await userEvent.clear(field);
    if (typed) await userEvent.type(field, typed);
    await save();

    expect(await nameInHeader('mira-dev')).toBeInTheDocument();
    expect(saved).toEqual([{ chosenName: null, avatar: 'rocket' }]);
  });

  it('says when a name is too long, and sends nothing until it’s shorter', async () => {
    const { container, saved } = openSite(profileHref, notChosen);
    await openForm();
    const field = await nameField();
    await userEvent.type(field, 'm'.repeat(31));
    await save();

    expect(screen.getByRole('alert')).toHaveTextContent(/^Use up to 30 letters/);
    expect(field).toBeInvalid();
    expect(field).toHaveFocus();
    expect(field).toHaveAccessibleDescription(/Use up to 30 letters/);
    expect(saved).toEqual([]);
    await expectNoAxeViolations(container);

    await userEvent.type(field, '{Backspace}');
    await save();
    expect(await nameInHeader('m'.repeat(30))).toBeInTheDocument();
    expect(screen.queryByText(/^Use up to 30 letters/)).not.toBeInTheDocument();
  });

  it('keeps what was typed when saving fails', async () => {
    const { container } = openSite(profileHref, { chosenName: 'Mira', avatar: 'rocket' }, 503);
    await openForm();
    await userEvent.type(await nameField(), '-Lou');
    await userEvent.click(avatarChoice('Moon'));
    await save();

    expect(await screen.findByText(/^We couldn’t save your name and avatar\./)).toHaveFocus();
    expect(await nameField()).toHaveValue('Mira-Lou');
    expect(avatarChoice('Moon')).toBeChecked();
    expect(await nameInHeader('Mira')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    await expectNoAxeViolations(container);
  });

  it('offers to sign in again when the session has ended', async () => {
    const { container } = openSite(profileHref, notChosen, 401);
    await openForm();
    await userEvent.type(await nameField(), 'Mira');
    await save();

    expect(await screen.findByText(/^We couldn’t save your name and avatar\./)).toHaveFocus();
    expect(screen.getAllByRole('button', { name: 'Sign in' })).toHaveLength(2);
    expect(screen.queryByRole('textbox', { name: 'Name' })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
