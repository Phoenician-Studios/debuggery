import { expect } from '@playwright/test';
import { levelIdOf } from '../web/src/bug-hunt/publicNames.ts';
import { readRecording } from './levels.ts';
import { expectNoAxeViolations, test } from './site.ts';

test('plays the first Level from the home page to the explanation', async ({ page, isMobile }) => {
  await page.goto('/');
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'Start with an easy bug' }).click();
  await expect(page).toHaveURL(/#\/bug-hunt\/[a-z0-9-]+$/);
  const level = readRecording(levelIdOf(page.url().split('/').at(-1) ?? ''));
  await expect(page.getByRole('heading', { level: 1, name: level.title })).toBeVisible();

  const probe = page.getByRole('button', { name: /Inspect:/ }).first();
  await probe.click();
  await expect(page.getByRole('group', { name: /^Inspected:/ })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${level.fault.line} is the problem` }).click();
  await expectNoAxeViolations(page);

  const fix = level.fixes.find(({ correct }) => correct);
  // The panel that replaces the fixes mustn't take the second click of a double click.
  await page.getByRole('button', { name: fix?.summary ?? '' }).dblclick();
  await expect(page.getByRole('heading', { name: 'Solved' })).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Root cause' })).toBeVisible();
  if (!isMobile) {
    const next = page.getByRole('link', { name: /^Next bug: / });
    await expect(next).toBeInViewport({ ratio: 1 });
    // The pinned button mustn't cover the lesson link under it.
    const lesson = page.locator('.solved').locator('.onward').getByRole('link').first();
    await lesson.focus();
    await expect(lesson).toBeInViewport({ ratio: 1 });
    const [lessonBox, nextBox] = await Promise.all([lesson.boundingBox(), next.boundingBox()]);
    expect(lessonBox?.y ?? 0).toBeGreaterThanOrEqual((nextBox?.y ?? 0) + (nextBox?.height ?? 0));
  }
  // On a phone the menu makes room while a Level is being solved, and then it's back.
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.goto('/#/progress');
  await expect(
    page.getByRole('region', { name: 'Practice' }).getByText(/^1 of \d+ solved$/),
  ).toBeVisible();
});

test('answers a wrong line by the button that asked, and moves nothing', async ({ page }) => {
  const level = readRecording('pagination-gap');
  await page.goto(`/#/bug-hunt/${level.id}`);
  const wrongLine = level.leads?.[0]?.line ?? 0;
  const guess = page.getByRole('group', { name: 'Your guess' });
  const faultyLine = page.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) });
  const topOf = (locator: typeof guess) =>
    locator.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);

  await page.getByRole('button', { name: new RegExp(`^Line ${wrongLine}:`) }).click();
  const lineTop = await topOf(faultyLine);
  await guess.getByRole('button', { name: `Line ${wrongLine} is the problem` }).click();
  await expect(guess.getByRole('status')).toContainText('Not quite.');
  await expect(guess.getByRole('status')).toBeInViewport({ ratio: 1 });
  expect(await topOf(faultyLine)).toBe(lineTop);

  // The reply stays while the next line is picked, and the bar keeps its height.
  const barHeight = (await guess.boundingBox())?.height;
  await faultyLine.click();
  await expect(guess.getByRole('button', { name: 'Cancel' })).toBeVisible();
  await expect(guess.getByRole('status')).toContainText('Not quite.');
  expect((await guess.boundingBox())?.height).toBeCloseTo(barHeight ?? 0, 0);
  await expectNoAxeViolations(page);
});
