import { chromium, type Browser, type Page } from '@playwright/test';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import ts from 'typescript';
import { describeTree } from '../accessibleTree.ts';
import { difference, type AnyExample, type Checker } from '../example.ts';
import { pageOf } from '../pageOf.ts';
import { baseOptions, compile } from '../typescript.ts';

/** Nothing is sent there. Without an address, a page may not store anything. */
const site = 'https://example.test';
const supportDir = join(process.cwd(), 'tools/lessons/support/page');

/** What the server of an example answers, by path. */
type Files = ReadonlyMap<string, { contentType: string; body: string }>;

/**
 * Checks examples about HTML, CSS and what a browser does with them. One in a single block runs on
 * an empty page. One in several files is a page with its own stylesheet and script, and its hidden
 * code uses that page and measures it.
 */
export const checkBrowser: Checker<AnyExample> = async (examples, scratchDir) => {
  const sources = [join(scratchDir, 'page.ts')];
  const write = async (path: string, code: string) => {
    await writeFile(join(scratchDir, path), `${code}\n`);
    if (path.endsWith('.ts')) sources.push(join(scratchDir, path));
  };
  await copyFile(join(supportDir, 'browser.ts'), join(scratchDir, 'page.ts'));
  await copyFile(join(supportDir, 'steps.ts'), join(scratchDir, 'steps.ts'));
  for (const example of examples) {
    await mkdir(join(scratchDir, example.name));
    if ('files' in example) {
      for (const { name, code } of example.files) await write(`${example.name}/${name}`, code);
    } else {
      await write(`${example.name}/hidden.ts`, example.code);
    }
  }
  const outDir = join(scratchDir, 'out');
  const mistakes = compile(sources, {
    ...baseOptions,
    rootDir: scratchDir,
    outDir,
    // Otherwise the names in one example would clash with those in another.
    moduleDetection: ts.ModuleDetectionKind.Force,
  });
  if (mistakes.length > 0) return mistakes;

  const browser = await chromium.launch();
  try {
    for (const example of examples) {
      const files = await filesOf(example, outDir);
      mistakes.push(
        ...difference(example.name, await printedBy(example, files, browser), example.output),
      );
    }
  } finally {
    await browser.close();
  }
  return mistakes;
};

const contentTypes: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

/** Everything that an example's page can ask for. */
async function filesOf(example: AnyExample, outDir: string): Promise<Files> {
  const files = new Map<string, { contentType: string; body: string }>();
  const add = (path: string, body: string) =>
    files.set(path, { contentType: contentTypes[extname(path)] ?? 'text/plain', body });
  const compiled = async (path: string) => {
    const code = await readFile(join(outDir, path), 'utf8');
    // A page that loads a file as a plain script can't have an export in it.
    add(`/${path}`, code.replace(/^export \{\};$/m, ''));
  };

  await Promise.all(['page.js', 'steps.js', `${example.name}/hidden.js`].map(compiled));
  const own = 'files' in example ? example.files : [];
  for (const { name, code } of own) {
    if (name.endsWith('.ts')) await compiled(`${example.name}/${name.replace(/ts$/, 'js')}`);
    else add(`/${example.name}/${name}`, code);
  }
  files.set(`/${example.name}/`, { contentType: 'text/html; charset=utf-8', body: pageOf(own) });
  return files;
}

/** What an example writes to the console, or the error that stopped it. */
async function printedBy({ name }: AnyExample, files: Files, browser: Browser): Promise<string> {
  const page = await (await browser.newContext()).newPage();
  page.setDefaultTimeout(3000);
  const printed: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'log') printed.push(message.text());
  });
  try {
    await page.route(`${site}/**`, (route) => {
      const { pathname } = new URL(route.request().url());
      // The compiler leaves imports as they are, without the ending of the file.
      const file = files.get(pathname) ?? files.get(`${pathname}.js`);
      return file ? route.fulfill(file) : route.fulfill({ status: 404 });
    });
    await letScriptsUse(page);
    await page.goto(`${site}/${name}/`);
    await page.evaluate(`import('${site}/${name}/hidden.js')`);
  } catch (error) {
    printed.push(String(error));
  } finally {
    await page.context().close();
  }
  return printed.join('\n');
}

/** Real clicks and keys, which move the focus and do whatever else a browser does by itself. */
async function letScriptsUse(page: Page): Promise<void> {
  await page.exposeFunction('clickOn', async (words: string) => {
    const [button, link] = (['button', 'link'] as const).map((role) =>
      page.getByRole(role, { name: words, exact: true }),
    );
    if (await button?.count()) return button?.click();
    if (await link?.count()) return link?.click();
    return page.getByText(words, { exact: true }).click();
  });
  await page.exposeFunction('typeInto', (label: string, words: string) =>
    page.getByLabel(label).fill(words),
  );
  await page.exposeFunction('pressKey', (key: string) => page.keyboard.press(key));
  await page.exposeFunction('resizeWindow', (width: number) =>
    page.setViewportSize({ width, height: 600 }),
  );
  await page.exposeFunction('storeInAnotherTab', (key: string, value: string) =>
    inAnotherTab(page, (tab) =>
      tab.evaluate((entry) => localStorage.setItem(...entry), [key, value] as const),
    ),
  );
  await page.exposeFunction('clearInAnotherTab', () =>
    inAnotherTab(page, (tab) => tab.evaluate(() => localStorage.clear())),
  );
  const session = await page.context().newCDPSession(page);
  await page.exposeFunction('accessibleTree', async () => {
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    return describeTree(nodes);
  });
  await session.send('Performance.enable');
  await page.exposeFunction('countLayouts', async () => {
    const { metrics } = await session.send('Performance.getMetrics');
    return metrics.find(({ name }) => name === 'LayoutCount')?.value ?? 0;
  });
}

/** Opens a second page of the same site for a moment, which shares its storage with the first. */
async function inAnotherTab(page: Page, action: (tab: Page) => Promise<void>): Promise<void> {
  const tab = await page.context().newPage();
  await tab.route(`${site}/**`, (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  await tab.goto(site);
  await action(tab);
  await tab.close();
}
