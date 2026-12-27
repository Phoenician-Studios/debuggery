import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { LanguageId } from '../../web/src/languages/languages.ts';
import { checkJava } from '../lessons/checkers/java.ts';
import { checkJavaScript } from '../lessons/checkers/javascript.ts';
import { difference, type Checker } from '../lessons/example.ts';
import { exec } from '../levels/runners/exec.ts';
import { latestTsc } from './latestTsc.ts';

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
