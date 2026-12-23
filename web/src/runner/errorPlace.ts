import { CompileError } from './compile.ts';
import type { Place } from './project.ts';

/** `new Function` puts its own two lines in front of the code it's given. */
const headerLines = 2;

/** The topmost line in the project's own files that an error came from, if the stack says. */
export function placeOf(error: unknown, paths: readonly string[]): Place | undefined {
  if (error instanceof CompileError) {
    return error.line === undefined ? undefined : { path: error.path, line: error.line };
  }
  const stack = error instanceof Error ? (error.stack ?? '') : '';
  for (const frame of stack.split('\n')) {
    const path = paths.find((each) => frame.includes(`${each}:`));
    const line = path && Number(/^\d+/.exec(frame.split(`${path}:`)[1] ?? '')?.[0]);
    if (path && line && line > headerLines) return { path, line: line - headerLines };
  }
  return undefined;
}

/** An error in one line, without the stack. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return `Threw something that isn't an Error: ${String(error)}`;
  if (error instanceof CompileError || error.name === 'AssertionError') return error.message;
  return `${error.name}: ${error.message}`;
}
