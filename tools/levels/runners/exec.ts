import { spawn } from 'node:child_process';

export interface ExecResult {
  code: number;
  output: string;
}

export interface ExecOptions {
  cwd: string;
  /** Added on top of this process's environment. */
  env?: Record<string, string>;
}

/** Runs a command and collects stdout and stderr together. A non-zero exit isn't an error. */
export function exec(command: string, args: string[], options: ExecOptions): Promise<ExecResult> {
  const { cwd, env = {} } = options;
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env } });
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code: code ?? 1, output }));
  });
}
