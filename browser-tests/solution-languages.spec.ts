import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

const problem = '/problems/no-repeats';

const language = (page: Page, name: string) =>
  page.getByRole('radio', { name: new RegExp(`^${name}`) });
const solution = (page: Page) => page.getByRole('group', { name: 'Reference solution' });

test('shows a solution in the language chosen in the settings', async ({ page }) => {
  await page.goto('/#/settings');
  await page
    .getByRole('group', { name: 'Your language' })
    .getByRole('radio', { name: 'Java' })
    .check({ force: true });

  await page.goto(problem);
  await expect(page.getByRole('textbox', { name: 'Your code' })).toBeVisible();
  await page.getByText(/^Show a solution/).click();
  await expect(language(page, 'Java')).toBeChecked();
  await expect(solution(page)).toContainText('static int longestWithoutRepeat(');
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test('changes the language with the arrow keys, and remembers it', async ({ page }) => {
  await page.goto(problem);
  await expect(page.getByRole('textbox', { name: 'Your code' })).toBeVisible();
  await page.getByText(/^Show a solution/).click();
  await language(page, 'TypeScript').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(solution(page)).toContainText('def longest_without_repeat(');
  await expect(language(page, 'Python')).toBeFocused();

  await page.goto('/dsa/stack');
  await expect(language(page, 'Python')).toBeChecked();
});

test('downloads a solution in another language only when somebody chooses it', async ({ page }) => {
  await page.goto(problem);
  await expect(page.getByRole('textbox', { name: 'Your code' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.getByText(/^Show a solution/).click();
  await expect(solution(page)).toContainText('export function longestWithoutRepeat(');
  expect(scripts).toEqual([]);

  await language(page, 'Java').check({ force: true });
  await expect(solution(page)).toContainText('static int longestWithoutRepeat(');
  expect(scripts).toHaveLength(1);
});
