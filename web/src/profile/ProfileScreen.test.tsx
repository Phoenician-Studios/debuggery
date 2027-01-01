// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignInContext } from '../account/signInContext.ts';
import { problemHref, profileHref, progressHref, settingsHref } from '../addresses/hrefs.ts';
import { routeAt } from '../addresses/route.ts';
import { lessons } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { mira } from '../test/mira.ts';
import { required } from '../test/required.ts';
import ProfileScreen from './ProfileScreen.tsx';

type ScreenAccount = ComponentProps<typeof ProfileScreen>['account'];

window.scrollTo = vi.fn();
afterEach(cleanup);

const signedIn: ScreenAccount = {
  session: { signInWith: ['github'], needsAccount: false, player: mira },
  saveStatus: 'saved',
  saveProfile: async () => true,
};
const signedOut: ScreenAccount = {
  ...signedIn,
  session: { signInWith: ['github'], needsAccount: false, player: null },
};
const problem = required(problems[0], 'a problem');

const editButton = () => screen.getByRole('button', { name: /name and avatar$/ });
const cardOf = (title: string) =>
  required(
    screen
      .getAllByRole('listitem')
      .find((item) => within(item).queryByRole('link', { name: title })),
    `the card for ${title}`,
  );

describe('who the player is', () => {
  it('shows their name, when they joined and how they sign in', async () => {
    const player = { ...mira, chosenName: 'Mira' };
    const { container } = render(
      <ProfileScreen
        store={inMemoryStore()}
        account={{ ...signedIn, session: { signInWith: ['github'], needsAccount: false, player } }}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toHaveFocus();
    expect(screen.getByText('Mira')).toBeInTheDocument();
    expect(
      screen.getByText('Joined in December 2026. Signed in with GitHub as mira-dev.'),
    ).toBeInTheDocument();
    expect(editButton()).toHaveAccessibleName('Edit name and avatar');
    expect(container.querySelector('img')).toHaveAttribute('src', `/avatars/${mira.avatar}.svg`);
    await expectNoAxeViolations(container);
  });

  it('asks somebody who goes by their GitHub name to choose one', async () => {
    const { container } = render(<ProfileScreen store={inMemoryStore()} account={signedIn} />);
    expect(screen.getByText('mira-dev')).toBeInTheDocument();
    expect(editButton()).toHaveAccessibleName('Choose a name and avatar');
    await expectNoAxeViolations(container);
  });

  it.each(['read-only', 'blocked'] as const)('offers no changes to a %s account', (standing) => {
    const session = {
      signInWith: ['github' as const],
      needsAccount: false,
      player: { ...mira, standing },
    };
    render(<ProfileScreen store={inMemoryStore()} account={{ ...signedIn, session }} />);
    expect(screen.getByText('mira-dev')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /name and avatar$/ })).not.toBeInTheDocument();
  });

  it('saves a new name, then puts the form away', async () => {
    const saveProfile = vi.fn(async () => true);
    const { container } = render(
      <ProfileScreen store={inMemoryStore()} account={{ ...signedIn, saveProfile }} />,
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await userEvent.click(editButton());
    const field = screen.getByRole('textbox', { name: 'Name' });
    expect(field).toHaveFocus();
    expect(screen.queryByRole('button', { name: /name and avatar$/ })).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await userEvent.type(field, 'Mira');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Your name and avatar are saved.')).toHaveFocus();
    expect(saveProfile).toHaveBeenCalledWith({ chosenName: 'Mira', avatar: mira.avatar });
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(editButton()).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('keeps the form and what was typed when saving fails', async () => {
    const { container } = render(
      <ProfileScreen
        store={inMemoryStore()}
        account={{ ...signedIn, saveProfile: async () => false }}
      />,
    );
    await userEvent.click(editButton());
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Mira');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(/^We couldn’t save your name and avatar\./)).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Mira');
    await expectNoAxeViolations(container);
  });

  it('takes no changes while it saves, because they would be lost', async () => {
    let failToSave = () => {};
    const saving = new Promise<boolean>((resolve) => {
      failToSave = () => resolve(false);
    });
    const { container } = render(
      <ProfileScreen
        store={inMemoryStore()}
        account={{ ...signedIn, saveProfile: () => saving }}
      />,
    );
    await userEvent.click(editButton());
    const field = screen.getByRole('textbox', { name: 'Name' });
    await userEvent.type(field, 'Mira');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await userEvent.type(field, '-Lou');
    expect(field).toHaveValue('Mira');
    screen.getAllByRole('radio').forEach((avatar) => expect(avatar).toBeDisabled());
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await expectNoAxeViolations(container);

    failToSave();
    expect(await screen.findByText(/^We couldn’t save your name and avatar\./)).toHaveFocus();
    await userEvent.type(field, '-Lou');
    expect(field).toHaveValue('Mira-Lou');
  });

  it('changes nothing on Cancel, and gives the focus back', async () => {
    const saveProfile = vi.fn(async () => true);
    const { container } = render(
      <ProfileScreen store={inMemoryStore()} account={{ ...signedIn, saveProfile }} />,
    );
    await userEvent.click(editButton());
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Somebody');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(editButton()).toHaveFocus();
    expect(saveProfile).not.toHaveBeenCalled();
    await userEvent.click(editButton());
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('');
    await expectNoAxeViolations(container);
  });
});

describe('what they’ve done', () => {
  it('counts each kind by difficulty, and leads to Progress', async () => {
    const store = inMemoryStore();
    saveSolved(store, problem.id);
    const { container } = render(<ProfileScreen store={store} account={signedIn} />);
    expect(screen.getByRole('heading', { name: 'What you’ve done' })).toBeInTheDocument();
    expect(cardOf('Problems')).toHaveTextContent(`1 of ${problems.length} solved`);
    expect(cardOf('Problems')).toHaveTextContent(/Easy \d+ of \d+/);
    expect(cardOf('Bug Hunt')).toHaveTextContent(`${levels.length} bugs`);
    expect(cardOf('Bug Hunt')).not.toHaveTextContent(/\b0\b/);
    expect(screen.getByRole('link', { name: 'See your progress' })).toHaveAttribute(
      'href',
      progressHref,
    );
    await expectNoAxeViolations(container);
  });

  it('leads to Settings for the ways to leave the account', () => {
    render(<ProfileScreen store={inMemoryStore()} account={signedIn} />);
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', settingsHref);
  });

  it('says which numbers are only in this browser', async () => {
    const store = inMemoryStore();
    markRead(store, required(lessons[0], 'a lesson').id, true);
    const { container } = render(<ProfileScreen store={store} account={signedIn} />);
    expect(screen.getByRole('heading', { name: 'What you’ve done' })).toBeInTheDocument();
    expect(cardOf('Lessons')).toHaveTextContent(`1 of ${lessons.length} read`);
    for (const title of ['Labs', 'Lessons'])
      expect(cardOf(title)).toHaveTextContent('Saved in this browser only');
    expect(cardOf('Problems')).not.toHaveTextContent('Saved in this browser only');
    await expectNoAxeViolations(container);
  });

  it('shows somebody new what there is and where to start, and no zeros', async () => {
    const { container } = render(<ProfileScreen store={inMemoryStore()} account={signedIn} />);
    const region = screen.getByRole('region', { name: 'What there is to do' });
    expect(within(region).getByRole('link', { name: /^Start: / })).toBeInTheDocument();
    expect(region).not.toHaveTextContent(/\b0\b/);
    await expectNoAxeViolations(container);
  });

  it('sends somebody back to the first thing they left half done', async () => {
    const store = inMemoryStore();
    saveDraft(store, problem.id, '// half done');
    const { container } = render(<ProfileScreen store={store} account={signedIn} />);
    expect(screen.getByRole('link', { name: `Continue: ${problem.title}` })).toHaveAttribute(
      'href',
      problemHref(problem.id),
    );
    await expectNoAxeViolations(container);
  });

  it.each([
    ['saving', 'Saving your progress…'],
    ['waiting', /^Your progress isn’t saved to your account yet\./],
  ] as const)(
    'doesn’t call a player new while the account hasn’t answered (%s)',
    async (saveStatus, text) => {
      const { container } = render(
        <ProfileScreen store={inMemoryStore()} account={{ ...signedIn, saveStatus }} />,
      );
      expect(screen.getByText(text)).toBeInTheDocument();
      // Under “What you’ve done”, the number of bugs there are would read as solved ones.
      expect(screen.getByRole('heading', { name: 'What there is to do' })).toBeInTheDocument();
      expect(screen.queryByText(/^Nothing here is done yet/)).not.toBeInTheDocument();
      await expectNoAxeViolations(container);
    },
  );
});

describe('signed out', () => {
  it('says what an account is for, and offers to sign in', async () => {
    const openSignIn = vi.fn();
    const { container } = render(
      <SignInContext value={{ open: openSignIn, providers: ['github'], address: profileHref }}>
        <ProfileScreen store={inMemoryStore()} account={signedOut} />
      </SignInContext>,
    );
    expect(screen.getByText('Your progress on any device.')).toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(openSignIn).toHaveBeenCalledOnce();
    await expectNoAxeViolations(container);
  });

  it.each<[string, ScreenAccount['session'], RegExp]>([
    [
      'nobody can sign in',
      { signInWith: [], needsAccount: false, player: null },
      /^Nobody can sign in on this site\./,
    ],
    ['the API hasn’t answered', null, /^Looking up your account/],
  ])('explains itself when %s', async (_, session, text) => {
    const { container } = render(
      <ProfileScreen store={inMemoryStore()} account={{ ...signedOut, session }} />,
    );
    expect(screen.getByText(text)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

it('has no address that names a player', () => {
  expect(routeAt('/#/profile')).toEqual({ screen: 'profile' });
  expect(routeAt('/#/profile/mira-dev')).toEqual({ screen: 'lost' });
});
