import { chromium, type Browser } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { difference, type Checker, type Example } from '../example.ts';
import { baseOptions, compile } from '../typescript.ts';

/** Checks examples about HTML and CSS: compiles them, then runs each on an empty page in Chromium. */
export const checkBrowser: Checker = async (examples, scratchDir) => {
  const sources = examples.map(({ name }) => join(scratchDir, `${name}.ts`));
  for (const [index, { code }] of examples.entries()) {
    // Without an export, TypeScript would treat all examples as one script with shared names.
    await writeFile(sources[index] ?? '', `${code}\nexport {};\n`);
  }
  const outDir = join(scratchDir, 'out');
  const mistakes = compile(sources, { ...baseOptions, outDir });
  if (mistakes.length > 0) return mistakes;

  const browser = await chromium.launch();
  try {
    for (const { name, output } of examples) {
      const code = await readFile(join(outDir, `${name}.js`), 'utf8');
      mistakes.push(...difference(name, await printedBy(code, browser), output));
    }
  } finally {
    await browser.close();
  }
  return mistakes;
};

const emptyPage = '<!doctype html><html lang="en"><title>Example</title><body></body>';
/** Nothing is sent there. Without an address, a page may not store anything. */
const address = 'https://example.test/';

/** What a script writes to the console, or the error that stopped it. */
async function printedBy(code: string, browser: Browser): Promise<Example['output']> {
  const page = await browser.newPage();
  const printed: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'log') printed.push(message.text());
  });
  try {
    await page.route(address, (route) =>
      route.fulfill({ contentType: 'text/html', body: emptyPage }),
    );
    await page.goto(address);
    await page.evaluate(`(async () => {${code.replace(/^export \{\};$/m, '')}\n})()`);
  } catch (error) {
    printed.push(String(error));
  } finally {
    await page.close();
  }
  return printed.join('\n');
}
