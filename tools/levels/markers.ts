/**
 * Level sources carry two kinds of marker comments that the player never sees:
 *
 *   // @fault                      at the end of the faulty line, -- @fault inside SQL, or # @fault in Python
 *   // @probe <id> "<label>": expr on its own line; shown on the next code line,
 *                                  and evaluated just before that line runs.
 *                                  Python writes it as # @probe
 */

export interface ProbeMarker {
  id: string;
  label: string;
  expression: string;
  /** 1-based line in the displayed source that the Probe is shown on. */
  line: number;
}

export interface ParsedSource {
  /** The source as the player sees it: markers removed. */
  lines: string[];
  probes: ProbeMarker[];
  /** 1-based displayed line of the Fault, if this file has one. */
  faultLine: number | null;
}

const PROBE = /^\s*(?:\/\/|#)\s*@probe\s+([a-z0-9-]+)\s+"([^"]+)"\s*:\s*(.+?)\s*$/;
const FAULT = /\s*(?:\/\/|--|#)\s*@fault\s*$/;

/**
 * An if, else, for, while or do header with no brace, whose body is the next statement.
 * A Probe placed there would become that body when instrumented and push the real
 * statement out of the loop or branch, so the recording would describe a different program.
 */
const UNBRACED_CONTROL_HEADER =
  /^\s*(?:\}\s*)?(?:(?:(?:else\s+)?if|for|while)\s*\(.*\)|else|do)\s*$/;

export class MarkerError extends Error {}

export function isProbeLine(line: string): boolean {
  return /^\s*(?:\/\/|#)\s*@probe\b/.test(line);
}

export function parseSource(source: string, file: string): ParsedSource {
  const lines: string[] = [];
  const probes: ProbeMarker[] = [];
  const pending: Omit<ProbeMarker, 'line'>[] = [];
  let faultLine: number | null = null;

  for (const raw of source.split('\n')) {
    if (isProbeLine(raw)) {
      const match = PROBE.exec(raw);
      if (!match) throw new MarkerError(`${file}: malformed @probe marker: ${raw.trim()}`);
      const [, id = '', label = '', expression = ''] = match;
      const previousCode = lines.findLast((line) => line.trim() !== '');
      if (previousCode !== undefined && UNBRACED_CONTROL_HEADER.test(previousCode)) {
        throw new MarkerError(
          `${file}: @probe ${id} follows "${previousCode.trim()}" without braces. Add braces so the Probe doesn't replace the body.`,
        );
      }
      pending.push({ id, label, expression });
      continue;
    }
    let line = raw;
    if (FAULT.test(line)) {
      if (faultLine !== null) throw new MarkerError(`${file}: more than one @fault marker`);
      line = line.replace(FAULT, '');
      faultLine = lines.length + 1;
    }
    lines.push(line);
    if (pending.length > 0 && line.trim() !== '') {
      for (const marker of pending) probes.push({ ...marker, line: lines.length });
      pending.length = 0;
    }
  }
  if (pending.length > 0) {
    throw new MarkerError(`${file}: @probe ${pending[0]?.id} has no code line after it`);
  }
  return { lines, probes, faultLine };
}

/** Removes every marker, for the Workbench copy and the fix overlays. */
export function stripMarkers(source: string): string {
  return source
    .split('\n')
    .filter((line) => !isProbeLine(line))
    .map((line) => line.replace(FAULT, ''))
    .join('\n');
}

/** Replaces each @probe marker with a call that records a Hit. */
export function instrument(source: string, call: (id: string, expression: string) => string) {
  return source
    .split('\n')
    .map((line) => {
      const match = PROBE.exec(line);
      if (!match) return line.replace(FAULT, '');
      const indent = /^\s*/.exec(line)?.[0] ?? '';
      const [, id = '', , expression = ''] = match;
      return indent + call(id, expression);
    })
    .join('\n');
}
