import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runInPlace } from '../../../web/src/runner/runInPlace.ts';
import { exec } from '../../levels/runners/exec.ts';
import { difference, type Checker, type Example } from '../example.ts';
import { typeErrorsIn } from '../typescript.ts';

/** Type-checks the examples, then runs each in Node and in the site's own runner. */
export const checkJavaScript: Checker = async (examples, scratchDir) => {
  await writeFile(join(scratchDir, 'package.json'), '{ "type": "module" }');
  const fileFor = ({ name }: Example) => join(scratchDir, `${name}.ts`);
  for (const example of examples) {
    // An empty export makes the file a module, so examples can reuse each other's names.
    await writeFile(fileFor(example), `${example.code}\nexport {};\n`);
  }
  const mistakes = typeErrorsIn(examples.map(fileFor));
  // One at a time, because some examples depend on the order timers fire in.
  for (const example of examples) mistakes.push(...(await runTwice(example, fileFor(example))));
  return mistakes;
};

async function runTwice({ name, code, output }: Example, file: string): Promise<string[]> {
  const inNode = await exec(process.execPath, ['--no-warnings', file], { cwd: process.cwd() });
  const inRunner = await runInPlace({ files: { 'example.ts': code }, entries: ['example.ts'] });
  return [
    ...difference(`${name}, in Node,`, inNode.output, output),
    ...difference(`${name}, in the browser runner,`, inRunner.logs.join('\n'), output),
  ];
}
