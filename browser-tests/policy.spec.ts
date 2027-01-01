import { expect } from '@playwright/test';
import { test } from './site.ts';

const elsewhere = 'https://elsewhere.example/script.js';

test('blocks a script from another site', async ({ page, pageErrors }) => {
  await page.route(elsewhere, (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'window.name = "taken over"' }),
  );
  await page.goto('/');
  await expect(page.addScriptTag({ url: elsewhere })).rejects.toThrow();
  expect(await page.evaluate('window.name')).toBe('');
  expect(pageErrors.splice(0)).toEqual([expect.stringContaining(elsewhere)]);
});

test('sends the headers that keep other sites out, and every visit on HTTPS', async ({
  request,
}) => {
  const headers = (await request.get('/')).headers();
  expect(headers).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'strict-transport-security': 'max-age=31536000',
  });
  expect(headers).not.toHaveProperty('x-robots-tag');
});
