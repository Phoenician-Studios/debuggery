import { spawn } from 'node:child_process';

export interface ExecResult {
  code: number;
  output: string;
  ranOutOfTime: boolean;
}

export interface ExecOptions {
  cwd: string;
  /** Added on top of this process's environment. */
  env?: Record<string, string>;
  /** After this many milliseconds, the command is stopped. */
  timeLimit?: number | undefined;
}

/** Runs a command and collects stdout and stderr together. A non-zero exit isn't an error. */
export function exec(command: string, args: string[], options: ExecOptions): Promise<ExecResult> {
  const { cwd, env = {}, timeLimit } = options;
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env } });
    let output = '';
    let ranOutOfTime = false;
    const stop = () => {
      ranOutOfTime = true;
      child.kill('SIGKILL');
    };
    const timer = timeLimit === undefined ? undefined : setTimeout(stop, timeLimit);
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, output, ranOutOfTime });
    });
  });
}
