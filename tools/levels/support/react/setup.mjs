/**
 * Loaded before the tests of a Level written in React. Gives Node a page to render on, and
 * compiles .tsx files, which Node can't do by removing the types alone.
 */
import '../../../lessons/support/browser.mjs';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { transform } from 'sucrase';

registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith('.tsx')) return nextLoad(url, context);
    const { code } = transform(readFileSync(fileURLToPath(url), 'utf8'), {
      transforms: ['typescript', 'jsx'],
      jsxRuntime: 'automatic',
      production: true,
    });
    return { format: 'module', source: code, shortCircuit: true };
  },
});
