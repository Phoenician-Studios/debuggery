import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { diffOverlay } from './referenceFix.ts';

let scratch: string;

beforeEach(async () => {
  scratch = await mkdtemp(join(tmpdir(), 'debuggery-reference-fix-test-'));
});

afterEach(() => rm(scratch, { recursive: true, force: true }));

async function folderWith(name: string, files: Record<string, string>): Promise<string> {
  const folder = join(scratch, name);
  for (const [path, text] of Object.entries(files)) {
    await mkdir(dirname(join(folder, path)), { recursive: true });
    await writeFile(join(folder, path), text);
  }
  return folder;
}

it('shows what a fix changes and what it adds, and leaves out what it keeps', async () => {
  const original = await folderWith('original', {
    'src/pages.js': 'const first = 1;\n',
    'src/same.js': 'const same = true;\n',
  });
  const fix = await folderWith('fix', {
    'src/form.js': 'const form = {};\nexport default form;\n',
    'src/pages.js': 'const first = 0;\n',
    'src/same.js': 'const same = true;\n',
  });

  expect(await diffOverlay(original, fix)).toBe(`--- /dev/null
+++ b/src/form.js
@@ -0,0 +1,2 @@
+const form = {};
+export default form;

--- a/src/pages.js
+++ b/src/pages.js
@@ -1 +1 @@
-const first = 1;
+const first = 0;
`);
});
