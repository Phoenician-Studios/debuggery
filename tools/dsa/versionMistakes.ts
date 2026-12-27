import { findLanguage, type LanguageId } from '../../web/src/languages/languages.ts';
import { exec } from '../levels/runners/exec.ts';
import { latestTsc } from './latestTsc.ts';
import { isRelease } from './version.ts';

/** Commands that print the version that's installed. */
const versionCommands: Record<LanguageId, [command: string, ...args: string[]]> = {
  typescript: [process.execPath, latestTsc, '--version'],
  java: ['java', '--version'],
  python: ['python3', '--version'],
};

/** What to say when the installed release isn't the one that the site's pages are written for. */
export async function versionMistakes(language: LanguageId): Promise<string[]> {
  const { name, version } = findLanguage(language);
  const [command, ...args] = versionCommands[language];
  const { output } = await exec(command, args, { cwd: process.cwd() });
  return isRelease(output, version)
    ? []
    : [`The pages are written for ${name} ${version}, and this is:\n${output}`];
}
