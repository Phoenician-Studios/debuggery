import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { LanguageId } from '../../web/src/languages/languages.ts';
import type { Checker, Example } from '../lessons/example.ts';
import { checkers } from './checkers.ts';
import { versionMistakes } from './versionMistakes.ts';

/** Runs examples in a language, on the version that the site names, and says which ones are wrong. */
export async function checkInLanguage(
  language: LanguageId,
  examples: readonly Example[],
  check: Checker = checkers[language],
): Promise<string[]> {
  const wrongVersion = await versionMistakes(language);
  if (wrongVersion.length > 0) return wrongVersion;
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-${language}-`));
  try {
    return await check(examples, scratchDir);
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}
