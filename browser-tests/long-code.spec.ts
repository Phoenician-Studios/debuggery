import { expect, type Locator } from '@playwright/test';
import { readRecording } from './levels.ts';
import { expectNoAxeViolations, test } from './site.ts';

const longCode = [
  ...Array.from({ length: 60 }, (_, index) => `// Line ${index + 1}`),
  'export function toBatches() {',
  '  return [];',
  '}',
].join('\n');

/** How far the bottom of one thing is above the top of another. Below zero, they overlap. */
async function roomBetween(upper: Locator, lower: Locator): Promise<number> {
  const bottom = await upper.evaluate((element) => element.getBoundingClientRect().bottom);
  return (await lower.evaluate((element) => element.getBoundingClientRect().top)) - bottom;
}

test('shows the result of a run while the player is in code longer than the screen', async ({
  page,
  isMobile,
}) => {
  await page.goto('/problems/mailing-batches');
  const editor = page.getByRole('textbox', { name: 'Your code' });
  const runButton = page.getByRole('button', { name: 'Run the tests' });
  await editor.press('ControlOrMeta+a');
  await page.keyboard.insertText(longCode);
  await page.keyboard.press('ControlOrMeta+Home');

  if (isMobile) {
    // A bar would take room from the code, and the result comes right below the button.
    await expect(runButton).not.toBeInViewport();
    return;
  }

  await expect(runButton).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('ControlOrMeta+Enter');
  const result = page.getByText(/^\d+ of \d+ tests fail/);
  await expect(result).toBeInViewport({ ratio: 1 });
  await expectNoAxeViolations(page);

  // The line with the cursor stays clear of the bar on the way down.
  const activeLine = page.locator('.cm-activeLine');
  for (let line = 1; line < 40; line++) await page.keyboard.press('ArrowDown');
  await expect(activeLine).toHaveText('// Line 40');
  await expect.poll(() => roomBetween(activeLine, runButton)).toBeGreaterThan(0);
});

test('shows the result of a player’s own fix in a Level with a long file', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'On a phone the result comes right below the button.');
  const level = readRecording('session-spread-first');
  await page.goto(`/#/bug-hunt/${level.id}`);
  await page.getByRole('button', { name: new RegExp(`^Line ${level.fault.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${level.fault.line} is the problem` }).click();

  const editor = page.getByRole('textbox', { name: `Your fix for ${level.fault.file}` });
  await editor.press('ControlOrMeta+Home');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(page.getByText(/^Visible tests: /)).toBeInViewport({ ratio: 1 });
});
