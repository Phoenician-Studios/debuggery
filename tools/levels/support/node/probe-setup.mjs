// Loaded with --import while a Level is recorded. Each @probe marker becomes a call to
// globalThis.__debuggeryProbe, which appends one Hit per line to DEBUGGERY_PROBE_FILE.
import { appendFileSync } from 'node:fs';
import { inspect } from 'node:util';

const file = process.env.DEBUGGERY_PROBE_FILE;
let step = 0;

globalThis.__debuggeryProbe = (id, read) => {
  let value;
  try {
    value = inspect(read(), { depth: 3, breakLength: Infinity, compact: true });
  } catch (error) {
    value = `threw ${error instanceof Error ? error.message : String(error)}`;
  }
  step += 1;
  if (file) appendFileSync(file, `${JSON.stringify({ id, step, value })}\n`);
};
