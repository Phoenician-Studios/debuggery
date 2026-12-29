import { expect } from '@playwright/test';
import { levelIdOf } from '../web/src/addresses/publicNames.ts';
import { readRecording } from './levels.ts';
import { expectNoAxeViolations, test } from './site.ts';
import { closedValues } from './values.ts';

test('plays the first Level from the home page to the explanation', async ({ page, isMobile }) => {
  await page.goto('/');
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'Start with an easy bug' }).click();
  await expect(page).toHaveURL(/#\/bug-hunt\/[a-z0-9-]+$/);
  const level = readRecording(levelIdOf(page.url().split('/').at(-1) ?? ''));
  await expect(page.getByRole('heading', { level: 1, name: level.title })).toBeVisible();

  await (await closedValues(page)).first().click();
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

test('takes someone on a keyboard to the value they inspect', async ({ page, isMobile }) => {
  const { probes } = readRecording('gold-without-paying');
  const last = probes.at(-1);
  await page.goto('/#/bug-hunt/gold-without-paying');
  const line = page.getByRole('button', {
    name: new RegExp(`^Line ${last?.line}: return members`),
  });
  const value = page.getByRole('group', { name: `Inspected: ${last?.label}` });

  if (isMobile) {
    const opener = page.getByRole('button', { name: /^Inspect a value/ });
    const choices = page.getByRole('list', { name: 'Values you can inspect' });
    await opener.press('Enter');
    await expect(choices).toBeInViewport({ ratio: 1 });
    await expectNoAxeViolations(page);
    await page.keyboard.press('Tab');
    await expect(choices.getByRole('button').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(choices).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.press('Enter');
  }
  await (
    isMobile
      ? page.getByRole('list', { name: 'Values you can inspect' })
      : page.getByRole('region', { name: 'Values from the run' })
  )
    .getByRole('button', { name: `Inspect ${last?.label}` })
    .press('Enter');

  await expect(value).toBeFocused();
  await expect(value).toBeInViewport({ ratio: 1 });
  await expect(line).toBeInViewport({ ratio: 1 });
  // Nothing covers the line, such as the bar under the code.
  await line.click({ trial: true });
  await expectNoAxeViolations(page);
});

test('keeps the bar under the code as tall as it was, on the smallest phone too', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#/bug-hunt/pagination-gap');
  await page.evaluate(() => localStorage.setItem('debuggery.bug-hunt.scored', 'yes'));
  await page.reload();
  const bar = page.getByRole('group', { name: 'Your guess' });
  await expect(bar.getByRole('button', { name: /^Inspect a value/ })).toContainText('−10 points');
  const height = (await bar.boundingBox())?.height ?? 0;
  await page.getByRole('button', { name: /^Line 5:/ }).click();
  await expect(bar.getByRole('button', { name: 'Cancel' })).toBeVisible();
  expect((await bar.boundingBox())?.height).toBeCloseTo(height, 0);
});
