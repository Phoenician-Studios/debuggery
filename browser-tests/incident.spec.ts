import { expect, type Locator } from '@playwright/test';
import { accuse, readIncident } from './incidents.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { stylesAndFonts } from './takingOver.ts';

/** Playwright calls something visible even when something else is drawn over it. */
async function isUncovered(locator: Locator): Promise<boolean> {
  return locator.evaluate((element) => {
    const { left, top, bottom } = element.getBoundingClientRect();
    return [top + 4, bottom - 4].every((y) => {
      const drawn = document.elementFromPoint(left + 4, y);
      return drawn !== null && element.contains(drawn);
    });
  });
}

/** Where something is on the page, however far the page has scrolled. */
async function placeOnPage(locator: Locator): Promise<{ top: number; height: number }> {
  return locator.evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    return { top: Math.round(top + window.scrollY), height: Math.round(height) };
  });
}

test('shows the whole answer to a wrong guess in an Incident', async ({ page }) => {
  const { id, leads, fault } = readIncident('charged-twice');
  // In a file longer than the screen, where bars stay at the bottom of it.
  const lead = leads.find(({ file }) => file === fault.file);
  if (!lead) throw new Error(`${id} needs a lead`);

  await page.goto(`/incidents/${id}`);
  await accuse(page, lead);

  const answer = page.getByText(lead.reply);
  await expect(answer).toBeVisible();
  await expect.poll(() => isUncovered(answer)).toBe(true);
});

test('fits an Incident with long Java names on the screen, up to the explanation', async ({
  page,
}) => {
  const { id, fault, fixes, preventions } = readIncident('empty-gift-card');
  const fix = fixes.find(({ correct }) => correct);
  const prevention = preventions.find(({ worth }) => worth === 'best');

  await page.goto(`/incidents/${id}`);
  await accuse(page, fault);
  await page.getByRole('button', { name: fix?.summary ?? '' }).click();
  await page.getByRole('button', { name: prevention?.summary ?? '' }).click();

  await expect(page.getByRole('heading', { name: 'Root cause' })).toBeVisible();
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
  const cause = page.getByText(`The cause is on line ${fault.line} of ${fault.file}.`);
  expect(await cause.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBe(0);
});

test('names the columns of a table that are cut off, and shows them on a press', async ({
  page,
}) => {
  await page.goto('/incidents/charged-twice');
  await page.getByRole('tab', { name: 'Database' }).click();
  await stylesAndFonts(page);
  const table = page.getByRole('region', { name: 'charges' });
  const chargedAt = table.getByRole('columnheader', { name: 'charged_at' });
  // The charges are the last table, so the last button is theirs.
  const button = page.getByRole('button', { name: /^(More columns|Back to)/ }).last();
  await expect(button).toHaveText(/^More columns: .*charged_at$/);
  await expectNoAxeViolations(page);
  const before = await placeOnPage(table);

  // A narrow screen takes more than one press.
  for (let label = await button.innerText(); label.startsWith('More');) {
    await button.click();
    await expect(button).not.toHaveText(label);
    label = await button.innerText();
  }

  await expect(chargedAt).toBeInViewport({ ratio: 1 });
  expect(await placeOnPage(table)).toEqual(before);
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
});
