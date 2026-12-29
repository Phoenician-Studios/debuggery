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

test('gets a ticket from someone without an account to an admin', async ({ page, baseURL }, {
  project,
}) => {
  const db = await openLocalDatabase(baseURL ?? '');
  const adminId = localAdminId(project.name);
  const email = `test-${project.name}@example.com`;
  await removePlayer(db, adminId);
  await addPlayer(db, adminId);

  // Each project sends one ticket, because one address can only send two a minute.
  await page.goto('/#/privacy');
  await page.getByText('All the details').click();
  await page.getByRole('link', { name: 'Send us a support ticket' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Support' })).toBeFocused();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
  await page.getByLabel('Your email address').fill(email);
  await page.getByLabel('How can we help?').fill('My progress is gone.');
  await page.getByRole('button', { name: 'Send ticket' }).click();

  await expect(page.getByRole('heading', { name: 'We’ve got your ticket' })).toBeFocused();
  const number = await page.getByText(/^[0-9A-Z]{4}-[0-9A-Z]{4}$/).innerText();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await signIn(page.context(), db, adminId);
  await page.goto('/#/admin/support');
  await page.reload();
  const ticket = page.getByRole('article').filter({ hasText: number });
  await expect(ticket).toContainText(email);
  await expect(ticket).toContainText('My progress is gone.');
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await ticket.getByRole('button', { name: 'Mark as closed' }).click();
  await expect(ticket).toBeHidden();

  await db('DELETE FROM support_tickets WHERE email = ?', email);
  await removePlayer(db, adminId);
});
