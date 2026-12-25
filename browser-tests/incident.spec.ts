import { readFileSync } from 'node:fs';
import { expect, type Locator } from '@playwright/test';
import type { IncidentRecording } from '../web/src/incidents/recording.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

function readIncident(incidentId: string): IncidentRecording {
  const file = new URL(`../web/src/incidents/recordings/${incidentId}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8')) as IncidentRecording;
}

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

test('shows the whole answer to a wrong guess in an Incident', async ({ page }) => {
  const { id, leads, fault } = readIncident('charged-twice');
  // In a file longer than the screen, where bars stay at the bottom of it.
  const lead = leads.find(({ file }) => file === fault.file);
  if (!lead) throw new Error(`${id} needs a lead`);

  await page.goto(`/#/incidents/${id}`);
  await page.getByRole('tab', { name: 'Code' }).click();
  const files = page.getByRole('group', { name: 'Files' });
  await files.getByRole('button', { name: lead.file.split('/').at(-1) ?? '', exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`^Line ${lead.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${lead.line} is the problem` }).click();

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

  await page.goto(`/#/incidents/${id}`);
  await page.getByRole('tab', { name: 'Code' }).click();
  const files = page.getByRole('group', { name: 'Files' });
  await files.getByRole('button', { name: fault.file.split('/').at(-1) ?? '' }).click();
  await page.getByRole('button', { name: new RegExp(`^Line ${fault.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${fault.line} is the problem` }).click();
  await page.getByRole('button', { name: fix?.summary ?? '' }).click();
  await page.getByRole('button', { name: prevention?.summary ?? '' }).click();

  await expect(page.getByRole('heading', { name: 'Root cause' })).toBeVisible();
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
  const cause = page.getByText(`The cause is on line ${fault.line} of ${fault.file}.`);
  expect(await cause.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBe(0);
});
