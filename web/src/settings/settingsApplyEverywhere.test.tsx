// @vitest-environment jsdom
import { cleanup, configure, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import {
  learnHref,
  levelListHref,
  settingsHref,
  topicsHref,
  universeHref,
} from '../addresses/hrefs.ts';
import { goTo } from '../test/goTo.ts';
import { openSite, signedOut } from '../test/openSite.tsx';

// Showing a page for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  await Promise.all([
    import('../bug-hunt/BugHunt.tsx'),
    import('../dsa/DsaSection.tsx'),
    import('../learn/LearnSection.tsx'),
    import('../level-list/LevelListScreen.tsx'),
    import('./SettingsScreen.tsx'),
  ]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  goTo('');
});

const inGroup = (name: string) => within(screen.getByRole('group', { name }));
const showSettings = async () => {
  goTo(settingsHref);
  await screen.findByRole('heading', { level: 1, name: 'Settings' });
};
/** The way to Bug Hunt in the menu, which is closed. */
const bugHuntInMenu = () =>
  screen
    .getByRole('navigation', { name: 'Main', hidden: true })
    .querySelector(`a[href="${universeHref}"], a[href="${levelListHref}"]`);

it('a change here applies on the pages it’s about', async () => {
  const user = userEvent.setup();
  openSite(settingsHref, signedOut, () => undefined);
  await showSettings();
  expect(bugHuntInMenu()).toHaveAttribute('href', universeHref);
  await user.click(inGroup('Open Bug Hunt as').getByRole('radio', { name: 'List' }));
  expect(bugHuntInMenu()).toHaveAttribute('href', levelListHref);

  await user.click(inGroup('Depth').getByRole('radio', { name: 'Advanced' }));
  await user.click(screen.getByRole('radio', { name: 'Python' }));
  goTo(learnHref);
  expect(await screen.findByRole('radio', { name: 'Advanced' })).toBeChecked();
  goTo(topicsHref('dsa'));
  expect(await screen.findByRole('radio', { name: /^Python/ })).toBeChecked();
});

it('a change elsewhere shows up here', async () => {
  const user = userEvent.setup();
  openSite(learnHref, signedOut, () => undefined);
  await user.click(await screen.findByRole('radio', { name: 'Basics' }));
  goTo(topicsHref('dsa'));
  await user.click(await screen.findByRole('radio', { name: /^Java/ }));
  goTo(levelListHref);
  await screen.findByRole('heading', { level: 1, name: 'Bug Hunt' });

  await showSettings();
  expect(inGroup('Depth').getByRole('radio', { name: 'Basics' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Java' })).toBeChecked();
  await waitFor(() =>
    expect(inGroup('Open Bug Hunt as').getByRole('radio', { name: 'List' })).toBeChecked(),
  );
});
