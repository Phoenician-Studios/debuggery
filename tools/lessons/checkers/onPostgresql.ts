import { mkdir, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { findLanguage, type LanguageId } from '../../../web/src/languages/languages.ts';
import { latestTsc } from '../../dsa/latestTsc.ts';
import { exec, type ExecResult } from '../../levels/runners/exec.ts';
import { connect, inNewDatabase, serverUrl } from '../databases.ts';
import { difference, type Checker, type Example } from '../example.ts';
import { librariesOf, printedBy, runJava, supportDir } from '../jvm.ts';
import { runScript } from './sql.ts';

/** Long enough for a slow machine. An example that takes longer has left a connection open. */
const timeLimit = 60_000;

/** Runs an example that finds its database at this address. */
type Run = (example: Example, databaseUrl: string) => Promise<ExecResult>;

const packagesDir = join(supportDir, 'database');

/** What each language needs before its first example: its libraries, for the most part. */
const prepare: Record<LanguageId, (scratchDir: string) => Promise<Run>> = {
  async typescript(scratchDir) {
    await symlink(join(process.cwd(), 'node_modules'), join(scratchDir, 'node_modules'));
    await writeFile(join(scratchDir, 'package.json'), '{ "type": "module" }');
    const tsconfig = JSON.stringify({
      extends: join(process.cwd(), 'dsa/tsconfig.json'),
      compilerOptions: { types: ['node'], moduleResolution: 'bundler' },
      include: ['*.ts'],
    });
    return async ({ name, code }, databaseUrl) => {
      const cwd = join(scratchDir, name);
      await mkdir(cwd);
      await writeFile(join(cwd, 'tsconfig.json'), tsconfig);
      await writeFile(join(cwd, 'example.ts'), code);
      const types = await exec(process.execPath, [latestTsc, '-p', '.'], { cwd });
      if (types.code !== 0) return types;
      const env = { DATABASE_URL: databaseUrl };
      return exec(process.execPath, ['--no-warnings', 'example.ts'], { cwd, env, timeLimit });
    };
  },

  async java(scratchDir) {
    const libraries = await librariesOf(join(packagesDir, 'pom.xml'), scratchDir);
    return async ({ name, code }, databaseUrl) => {
      // Java names the class around a bare `void main()` after the file.
      const file = `${name.replaceAll('-', '_')}.java`;
      await writeFile(join(scratchDir, file), code);
      const env = { DATABASE_URL: jdbcUrlOf(databaseUrl) };
      // Sends Hibernate's log to the logger that throws it away, like the pool's.
      const quiet = '-Dorg.jboss.logging.provider=slf4j';
      return runJava([quiet, '-cp', libraries, file], scratchDir, { env, timeLimit });
    };
  },

  async python(scratchDir) {
    const packages = join(scratchDir, 'packages');
    const requirements = join(packagesDir, 'requirements.txt');
    const args = ['--quiet', '--no-deps', '--target', packages, '--requirement', requirements];
    const install = await exec('python3', ['-m', 'pip', 'install', ...args], { cwd: scratchDir });
    if (install.code !== 0) throw new Error(`pip can't get the packages:\n${install.output}`);
    return async ({ name, code }, databaseUrl) => {
      const file = `${name}.py`;
      await writeFile(join(scratchDir, file), code);
      const env = { DATABASE_URL: databaseUrl, PYTHONPATH: packages };
      return exec('python3', [file], { cwd: scratchDir, env, timeLimit });
    };
  },
};

/** The address as Java's driver wants it, with the user and the password among the options. */
export function jdbcUrlOf(databaseUrl: string): string {
  const { host, pathname, username, password, searchParams } = new URL(databaseUrl);
  searchParams.set('user', decodeURIComponent(username));
  if (password) searchParams.set('password', decodeURIComponent(password));
  return `jdbc:postgresql://${host}${pathname}?${searchParams.toString()}`;
}

/** Runs each example on a database of its own, which the SQL that it comes with has filled. */
export const checkOnPostgresql =
  (language: LanguageId): Checker =>
  async (examples, scratchDir) => {
    const run = await prepare[language](scratchDir);
    const server = await connect(serverUrl);
    const mistakes: string[] = [];
    try {
      for (const example of examples) {
        const { name, output, tables = '' } = example;
        const result = await inNewDatabase(server, `${name}-${language}`, async (url) => {
          await runScript(tables, url);
          return run(example, url);
        });
        const where = `${name}, in ${findLanguage(language).name},`;
        if (result.ranOutOfTime) {
          mistakes.push(`${where} didn't end in time. Does it close its connections?`);
        }
        mistakes.push(...difference(where, printedBy(result), output));
      }
    } finally {
      await server.end();
    }
    return mistakes;
  };
