import type { Locator, Page } from '@playwright/test';

/** Every value that's still closed: in the list beside the code, or behind the button under it. */
export async function closedValues(page: Page): Promise<Locator> {
  // The list needs 76rem, the width in workspace.css.
  if ((page.viewportSize()?.width ?? 0) >= 76 * 16) {
    return page.getByRole('region', { name: 'Values from the run' }).getByRole('button');
  }
  await page.getByRole('button', { name: /^Inspect a value/ }).click();
  return page.getByRole('list', { name: 'Values you can inspect' }).getByRole('button');
}
