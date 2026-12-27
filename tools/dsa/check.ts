/**
 * pnpm dsa:check          runs every example on the data structure pages, and fails if one
 *                         prints something other than what its page shows
 * pnpm dsa:check python   checks only that language
 *
 * It needs the versions the pages promise: see web/src/languages/languages.ts.
 */
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  findLanguage,
  languageIds,
  languageIdSchema,
  type LanguageId,
} from '../../web/src/languages/languages.ts';
import type { Example } from '../lessons/example.ts';
import { exec } from '../levels/runners/exec.ts';
import { checkers, versionCommands } from './checkers.ts';
import { readTopicContent } from './readTopic.ts';
import { isRelease } from './version.ts';

const dsaDir = join(process.cwd(), 'dsa');

function examplesIn(topicId: string, language: LanguageId): Example[] {
  const { builds, languageNotes } = readTopicContent(join(dsaDir, topicId));
  return [
    ...builds.map(({ id, code, output }) => ({
      name: `${topicId}-${id}`,
      code: code[language],
      output,
    })),
    ...languageNotes[language]
      .filter((part) => part.kind === 'example')
      .map(({ code, output }, index) => ({ name: `${topicId}-notes-${index + 1}`, code, output })),
  ];
}

async function versionMistakes(language: LanguageId): Promise<string[]> {
  const { name, version } = findLanguage(language);
  const [command, ...args] = versionCommands[language];
  const { output } = await exec(command, args, { cwd: process.cwd() });
  return isRelease(output, version)
    ? []
    : [`The pages are written for ${name} ${version}, and this is:\n${output}`];
}

async function check(language: LanguageId, examples: readonly Example[]): Promise<string[]> {
  const wrongVersion = await versionMistakes(language);
  if (wrongVersion.length > 0) return wrongVersion;
  const scratchDir = await mkdtemp(join(tmpdir(), `debuggery-dsa-${language}-`));
  try {
    return await checkers[language](examples, scratchDir);
  } finally {
    await rm(scratchDir, { recursive: true, force: true });
  }
}

async function main(wanted: readonly LanguageId[]): Promise<void> {
  const folders = await readdir(dsaDir, { withFileTypes: true });
  const topicIds = folders.filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const checkLanguage = async (language: LanguageId) => {
    const examples = topicIds.flatMap((id) => examplesIn(id, language));
    const mistakes = await check(language, examples);
    if (mistakes.length > 0) {
      console.error(mistakes.join('\n'));
      process.exitCode = 1;
    } else {
      const { name } = findLanguage(language);
      console.log(`${name}: all ${examples.length} examples print what their page shows`);
    }
  };
  await Promise.all(wanted.map(checkLanguage));
}

const args = process.argv.slice(2).map((arg) => languageIdSchema.parse(arg));
await main(args.length > 0 ? args : languageIds);
