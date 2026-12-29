import { fileURLToPath } from 'node:url';
import { importProblems } from './importProblems.ts';
import { tangledFolders } from './rules.ts';

const problems = await importProblems(
  fileURLToPath(new URL('../../', import.meta.url)),
  tangledFolders,
);
if (problems.length > 0) {
  console.error(problems.join('\n\n'));
  process.exitCode = 1;
}
