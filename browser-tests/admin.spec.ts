import { expect } from '@playwright/test';
import { localAdminId } from './localAdmins.ts';
import { addPlayer, openLocalDatabase, removePlayer, signIn } from './localPlayers.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

test.skip(Boolean(process.env['SITE_URL']), 'Made-up players only go in a local database');
// Each project has one admin, so its tests take turns.
test.describe.configure({ mode: 'default' });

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

test('shows an admin a message, and hides it once it’s been handled', async ({ page, baseURL }, {
  project,
}) => {
  const db = await openLocalDatabase(baseURL ?? '');
  const adminId = localAdminId(project.name);
  const id = `test-message-${project.name}`;
  await removePlayer(db, adminId);
  await addPlayer(db, adminId);
  await signIn(page.context(), db, adminId);
  await db('DELETE FROM feedback WHERE id = ?', id);
  await db(
    `INSERT INTO feedback (id, kind, message, page, sent_at)
     VALUES (?1, 'bug', ?1, '/problems/mailing-batches', ?2)`,
    id,
    new Date().toISOString(),
  );

  await page.goto('/#/admin');
  await page
    .getByRole('navigation', { name: 'Admin' })
    .getByRole('link', { name: 'Feedback' })
    .click();
  const message = page.getByRole('article').filter({ hasText: id });
  await expect(message).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await message.getByRole('button', { name: 'Mark as handled' }).click();
  await expect(message).toBeHidden();

  await page.reload();
  const showHandled = page.getByRole('checkbox', { name: /^Show handled messages/ });
  await expect(showHandled).toBeVisible();
  await expect(message).toBeHidden();
  await showHandled.check();
  await expect(message).toBeVisible();

  await db('DELETE FROM feedback WHERE id = ?', id);
  await removePlayer(db, adminId);
});

test('shows an admin what an account did', async ({ page, baseURL }, { project }) => {
  const db = await openLocalDatabase(baseURL ?? '');
  const adminId = localAdminId(project.name);
  const playerId = adminId + 1000;
  const name = `test-player-${playerId}`;
  await Promise.all([adminId, playerId].map((id) => removePlayer(db, id)));
  await addPlayer(db, adminId);
  await addPlayer(db, playerId);
  await signIn(page.context(), db, adminId);
  const now = new Date().toISOString();
  await db("INSERT INTO activity VALUES (?, 'mailing-batches', 'start', ?)", playerId, now);
  await db(
    "INSERT INTO refusals (github_id, day, reason, count) VALUES (?, ?, 'invalid-body', 1000)",
    playerId,
    now.slice(0, 10),
  );

  await page.goto('/#/admin');
  await page
    .getByRole('navigation', { name: 'Admin' })
    .getByRole('link', { name: 'Accounts' })
    .click();
  await expect(page.getByRole('row').filter({ hasText: name })).toContainText('1,000');
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByRole('table', { name: 'Refused requests by day' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Split a mailing into batches' })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await Promise.all([adminId, playerId].map((id) => removePlayer(db, id)));
});

test('lets an admin block an account, which shows in that player’s browser', async ({
  page,
  browser,
  baseURL,
}, { project }) => {
  const db = await openLocalDatabase(baseURL ?? '');
  const adminId = localAdminId(project.name);
  const playerId = adminId + 1000;
  await Promise.all([adminId, playerId].map((id) => removePlayer(db, id)));
  await addPlayer(db, adminId);
  await addPlayer(db, playerId);
  await signIn(page.context(), db, adminId);
  const theirs = await browser.newContext({ ...(baseURL && { baseURL }) });
  await signIn(theirs, db, playerId);
  const player = await theirs.newPage();
  const run = player.getByRole('button', { name: 'Run the tests' });
  const notice = player.getByRole('region', { name: 'Your account is blocked' });
  await player.goto('/problems/mailing-batches/');
  await expect(player.getByRole('button', { name: /^Signed in as/ })).toBeVisible();
  await expect(run).toBeVisible();

  await page.goto(`/#/admin/accounts/${playerId}`);
  const choices = page.getByRole('group', { name: 'What it may do' });
  await choices.getByRole('radio', { name: /^Blocked/ }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(/^Blocked since .* set by test-player-/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await player.reload();
  await expect(notice).toBeVisible();
  await expect(player.getByText('You can’t play while your account is blocked.')).toBeVisible();
  await expect(run).toBeHidden();
  await expectNoSidewaysScroll(player);
  await expectNoAxeViolations(player);

  await choices.getByRole('radio', { name: /^Active/ }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(/^Active since/)).toBeVisible();
  await player.reload();
  await expect(run).toBeVisible();
  await expect(notice).toBeHidden();

  await theirs.close();
  await Promise.all([adminId, playerId].map((id) => removePlayer(db, id)));
});
