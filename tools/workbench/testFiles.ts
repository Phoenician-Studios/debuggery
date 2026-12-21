/**
 * Whether a project path is test code, by the conventions the Levels use: Maven's
 * src/test/java tree, a test/ or tests/ folder, or a *.test.js file.
 */
export function isTestCode(path: string): boolean {
  const normalized = path.replaceAll('\\', '/');
  if (!/\.(java|[cm]?[jt]s)$/.test(normalized)) return false;
  return (
    /(^|\/)src\/test\//.test(normalized) ||
    /(^|\/)tests?\//.test(normalized) ||
    /\.test\.[cm]?[jt]s$/.test(normalized)
  );
}
