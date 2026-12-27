import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findLanguage, type LanguageId } from '../../web/src/languages/languages.ts';
import type { Example } from '../lessons/example.ts';
import { exec } from '../levels/runners/exec.ts';
import { checkers, versionCommands } from './checkers.ts';
import { isRelease } from './version.ts';

async function versionMistakes(language: LanguageId): Promise<string[]> {
  const { name, version } = findLanguage(language);
  const [command, ...args] = versionCommands[language];
  const { output } = await exec(command, args, { cwd: process.cwd() });
  return isRelease(output, version)
    ? []
    : [`The pages are written for ${name} ${version}, and this is:\n${output}`];
}

/** Runs examples in a language, on the version that the site names, and says which ones are wrong. */
export async function checkInLanguage(
  language: LanguageId,
  examples: readonly Example[],
): Promise<string[]> {
  const wrongVersion = await versionMistakes(language);
  if (wrongVersion.length > 0) return wrongVersion;
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-${language}-`));
  try {
    return await checkers[language](examples, scratchDir);
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}
