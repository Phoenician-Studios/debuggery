import { existsSync } from 'node:fs';
import { readFile, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const setupFile = fileURLToPath(new URL('../support/react/setup.mjs', import.meta.url));
const installedPackages = fileURLToPath(new URL('../../../node_modules', import.meta.url));

/** Whether a project's package.json asks for React. */
export async function usesReact(projectDir: string): Promise<boolean> {
  const packageFile = join(projectDir, 'package.json');
  if (!existsSync(packageFile)) return false;
  const { dependencies } = JSON.parse(await readFile(packageFile, 'utf8')) as {
    dependencies?: Record<string, string>;
  };
  return dependencies?.react !== undefined;
}

/** Lets a project in a temporary folder import this repo's packages. */
export async function linkPackages(projectDir: string): Promise<void> {
  const link = join(projectDir, 'node_modules');
  if (!existsSync(link)) await symlink(installedPackages, link, 'junction');
}

/** What `node --test` needs in front of it, and the files to run: it doesn't look for .tsx itself. */
export const reactTestArgs = {
  before: ['--import', setupFile],
  files: ['{src,test,tests}/**/*.test.{ts,tsx}'],
};
