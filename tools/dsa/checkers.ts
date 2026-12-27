import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { LanguageId } from '../../web/src/languages/languages.ts';
import { checkJava } from '../lessons/checkers/java.ts';
import { checkJavaScript } from '../lessons/checkers/javascript.ts';
import { difference, type Checker } from '../lessons/example.ts';
import { exec } from '../levels/runners/exec.ts';

/**
 * TypeScript 7, which has no compiler API the way 6 did. The site still needs that API to check
 * code in the browser, so the repo has both, and this one goes by another name.
 */
const latestTsc = join(process.cwd(), 'node_modules/typescript-latest/bin/tsc');

const checkTypeScript: Checker = async (examples, scratchDir) => {
  const mistakes = await checkJavaScript(examples, scratchDir);
  const project = { extends: join(process.cwd(), 'dsa/tsconfig.json'), include: ['*.ts'] };
  await writeFile(join(scratchDir, 'tsconfig.json'), JSON.stringify(project));
  const types = await exec(process.execPath, [latestTsc, '-p', '.'], { cwd: scratchDir });
  return types.code === 0 ? mistakes : [...mistakes, types.output];
};

const checkPython: Checker = async (examples, scratchDir) => {
  const mistakes: string[] = [];
  for (const { name, code, output } of examples) {
    const file = join(scratchDir, `${name}.py`);
    await writeFile(file, code);
    const run = await exec('python3', [file], { cwd: scratchDir });
    mistakes.push(...difference(name, run.output, output));
  }
  return mistakes;
};

export const checkers: Record<LanguageId, Checker> = {
  typescript: checkTypeScript,
  java: checkJava,
  python: checkPython,
};

/** Commands that print the version each checker uses. */
export const versionCommands: Record<LanguageId, [command: string, ...args: string[]]> = {
  typescript: [process.execPath, latestTsc, '--version'],
  java: ['java', '--version'],
  python: ['python3', '--version'],
};
