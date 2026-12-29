import { expect, it } from 'vitest';
import { exec } from './exec.ts';

const node = (code: string, timeLimit?: number) =>
  exec(process.execPath, ['-e', code], { cwd: process.cwd(), timeLimit });

it('stops a command that takes longer than it may, and says so', async () => {
  const run = await node("console.log('started'); setInterval(() => {}, 1_000);", 500);
  expect(run).toMatchObject({ code: 1, output: 'started\n', ranOutOfTime: true });
});

it('lets a command that ends in time finish', async () => {
  const run = await node("console.log('done'); process.exitCode = 3;", 20_000);
  expect(run).toMatchObject({ code: 3, output: 'done\n', ranOutOfTime: false });
});
