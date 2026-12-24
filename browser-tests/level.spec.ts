import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import type { Recording } from '../web/src/levels/recording.ts';
import { expectNoAxeViolations, test } from './site.ts';

function readRecording(levelId: string): Recording {
  const file = new URL(`../web/src/levels/recordings/${levelId}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8')) as Recording;
}

test('plays the first Level from the home page to the explanation', async ({ page }) => {
  await page.goto('/');
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'Start with an easy bug' }).click();
  await expect(page).toHaveURL(/#\/bug-hunt\/[a-z0-9-]+$/);
  const level = readRecording(page.url().split('/').at(-1) ?? '');
  await expect(page.getByRole('heading', { level: 1, name: level.title })).toBeVisible();

  const probe = page.getByRole('button', { name: /Inspect:/ }).first();
  await probe.click();
  await expect(page.getByRole('group', { name: /^Inspected:/ })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${level.fault.line} is the problem` }).click();
  await expectNoAxeViolations(page);

  const fix = level.fixes.find(({ correct }) => correct);
  await page.getByRole('button', { name: fix?.summary ?? '' }).click();
  await expect(page.getByRole('heading', { name: 'Solved' })).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Root cause' })).toBeVisible();
  // On a phone the menu makes room while a Level is being solved, and then it's back.
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.goto('/#/progress');
  await expect(
    page.getByRole('region', { name: 'Practice' }).getByText(/^1 of \d+ solved$/),
  ).toBeVisible();
});
