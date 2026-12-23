/**
 * Compressed kilobytes the home page may download before it can be used: the page itself, its
 * scripts and its styles. docs/performance.md has the measurements behind the number.
 */
export const firstLoadBudgetKb = 140;

/** The scripts and styles a built page asks for right away, as paths inside the build. */
export function firstLoadAssets(html: string): string[] {
  return [
    ...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="\/([^"]+\.(?:js|css))"/g),
  ].flatMap(([, file]) => (file ? [file] : []));
}

/** Says by how much the first load is over budget, or undefined if it fits. */
export function firstLoadProblem(
  compressedBytes: number,
  budgetKb: number = firstLoadBudgetKb,
): string | undefined {
  const kilobytes = compressedBytes / 1000;
  if (kilobytes <= budgetKb) return undefined;
  const excess = (kilobytes - budgetKb).toFixed(1);
  return `The first load is ${kilobytes.toFixed(1)} kB compressed, ${excess} kB over the ${budgetKb} kB budget. See docs/performance.md.`;
}
