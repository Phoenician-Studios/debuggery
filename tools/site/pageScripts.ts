/**
 * Compressed kilobytes of scripts that a page may wait for, by the name of its file in the build.
 * docs/performance.md has the measurements behind the numbers.
 */
export const pageBudgetsKb: Readonly<Record<string, number>> = {
  BugHunt: 150,
  IncidentSection: 160,
  ReviewSection: 160,
  BlueprintSection: 145,
};

const staticImport = /\b(?:from|import)\s*["']\.\/([^"']+\.js)["']/g;

/**
 * Every script that has to arrive before this one can run, itself included. An `import()` isn't
 * one of them, because the page doesn't wait for it.
 */
export function scriptsBehind(entry: string, read: (file: string) => string): string[] {
  const found = new Set([entry]);
  for (const file of found) {
    for (const [, needed] of read(file).matchAll(staticImport)) if (needed) found.add(needed);
  }
  return [...found];
}

/** The file a page became in the build, which adds a hash to its name. */
export function pageScript(page: string, files: readonly string[]): string | undefined {
  return files.find((file) => file.startsWith(`${page}-`) && file.endsWith('.js'));
}

/** Says that a page is over its budget, or undefined if it fits. */
export function pageProblem(
  page: string,
  compressedBytes: number,
  budgetKb: number,
): string | undefined {
  const kilobytes = compressedBytes / 1000;
  if (kilobytes <= budgetKb) return undefined;
  return `${page} waits for ${kilobytes.toFixed(1)} kB of scripts, and its budget is ${budgetKb} kB. See docs/performance.md.`;
}
