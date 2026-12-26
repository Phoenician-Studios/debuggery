import { expect } from '@playwright/test';
import { localAdminId } from './localAdmins.ts';
import { addPlayer, openLocalDatabase, removePlayer, signIn } from './localPlayers.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

test.skip(Boolean(process.env['SITE_URL']), 'Made-up players only go in a local database');

test('opens admin for an account on the list, and for nobody else', async ({ page, baseURL }, {
  project,
}) => {
  const db = await openLocalDatabase(baseURL ?? '');
  const adminId = localAdminId(project.name);
  const playerId = adminId + 1000;
  const lost = page.getByRole('heading', { name: 'Page not found' });
  const admin = page.getByRole('heading', { level: 1, name: 'Admin' });
  await Promise.all([adminId, playerId].map((id) => removePlayer(db, id)));
  await addPlayer(db, adminId);
  await addPlayer(db, playerId);

  await page.goto('/#/admin');
  await expect(lost).toBeVisible();

  await signIn(page.context(), db, playerId);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Signed in as/ })).toBeVisible();
  await expect(lost).toBeVisible();

  await signIn(page.context(), db, adminId);
  await page.reload();
  await expect(admin).toBeVisible();
  // This admin and the player are in a real database, so there are two at least.
  const accounts = page.getByRole('region', { name: 'Accounts' });
  await expect(accounts.getByRole('definition').first()).toHaveText(/^([2-9]|\d\d+)$/);
  await expect(accounts.getByRole('table', { name: 'Sign-ups by day' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Test the map' })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await removePlayer(db, adminId);
  await page.reload();
  await expect(lost).toBeVisible();
  await removePlayer(db, playerId);
});
