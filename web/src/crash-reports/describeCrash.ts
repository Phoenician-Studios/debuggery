import { cleanCrashMessage, crashSchema, type Crash } from '../../../shared/crashes.ts';
import { pageAt } from '../../../shared/sitePage.ts';

export interface Surroundings {
  /** The site's own address, such as `https://debuggery.io`. */
  origin: string;
  address: string;
  version: string;
}

/** The crash to count, or null when it wasn't in our code or says nothing we can use. */
export function describeCrash(
  thrown: unknown,
  { origin, address, version }: Surroundings,
): Crash | null {
  const error = rootCause(thrown);
  // Scripts from elsewhere only leave "Script error." without an error object.
  if (!(error instanceof Error) || isFailedDownload(error)) return null;
  const place = placeInOurCode(error, origin);
  if (place === null) return null;
  const crash = {
    name: /^[a-z]{1,40}$/i.test(error.name) ? error.name : 'Error',
    message: cleanCrashMessage(error.message),
    place,
    page: pageAt(address),
    version,
  };
  return crashSchema.safeParse(crash).data ?? null;
}

function rootCause(thrown: unknown): unknown {
  let error = thrown;
  // Errors can point at each other, so this doesn't follow them forever.
  for (let depth = 0; depth < 5; depth += 1) {
    if (!(error instanceof Error) || error.cause === undefined) break;
    error = error.cause;
  }
  return error;
}

/** Vite reports a stylesheet that didn't arrive from inside our own script. */
function isFailedDownload({ message }: Error): boolean {
  return message.startsWith('Unable to preload CSS');
}

/**
 * The file, line and column of ours that the error came from. Null when the first script in the stack
 * is somebody else's, such as an extension, or the worker that runs what the player wrote.
 */
function placeInOurCode({ message, stack = '' }: Error, origin: string): string | null {
  // Chrome puts the message above the stack, and it could hold anything.
  const calls = stack.replace(message, '');
  const [, file, position] = /([a-z-]+:\/\/[^\s()]+?)(:\d+:\d+)/.exec(calls) ?? [];
  const folder = `${origin}/assets/`;
  if (!file?.startsWith(folder)) return null;
  const name = file.slice(folder.length);
  return name.startsWith('worker-') ? null : `${name}${position}`;
}
