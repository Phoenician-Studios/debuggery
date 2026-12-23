/** One statement, and the connection it's sent on. */
export interface Step {
  /** Undefined until the script names someone. */
  who: string | undefined;
  statement: string;
}

const speaker = /^-- (\w+):$/;

/**
 * Splits an example into statements. Each has to end its last line with a semicolon. A comment
 * such as `-- Ana:` sends what follows on Ana's own connection, so an example can show two
 * people using the database at the same time.
 */
export function readSteps(script: string): Step[] {
  const steps: Step[] = [];
  let who: string | undefined;
  let lines: string[] = [];
  for (const line of script.split('\n')) {
    const name = speaker.exec(line.trim())?.[1];
    if (name) {
      if (hasSql(lines)) throw new Error(`This has to end before ${name} starts:\n${lines.join('\n')}`); // prettier-ignore
      who = name;
      lines = [];
      continue;
    }
    lines.push(line);
    if (line.trimEnd().endsWith(';') && !isComment(line)) {
      steps.push({ who, statement: lines.join('\n').trim() });
      lines = [];
    }
  }
  if (hasSql(lines)) throw new Error(`This doesn't end with a semicolon:\n${lines.join('\n')}`);
  return steps;
}

const isComment = (line: string) => line.trim().startsWith('--');
const hasSql = (lines: readonly string[]) =>
  lines.some((line) => line.trim() !== '' && !isComment(line));

/** Lines rows up under their column names, the way psql does. */
export function formatTable(
  columns: readonly string[],
  rows: readonly (readonly (string | null)[])[],
): string {
  const cells = rows.map((row) => row.map((value) => value ?? 'null'));
  const widths = columns.map((name, column) =>
    Math.max(name.length, ...cells.map((row) => row[column]?.length ?? 0)),
  );
  const line = (values: readonly string[]) =>
    ` ${values.map((value, column) => value.padEnd(widths[column] ?? 0)).join(' | ')}`.trimEnd();
  const rule = widths.map((width) => '-'.repeat(width + 2)).join('+');
  return [line(columns), rule, ...cells.map(line)].join('\n');
}
