const TEST_TREE = [
  /(^|\/)src\/test\//,
  /(^|\/)tests?\//,
  /\.test\.[cm]?[jt]sx?$/,
  /(^|\/)test_[^/]*\.py$/,
];
const CODE_FILE = /\.(java|py|[cm]?[jt]sx?)$/;

function normalize(path: string): string {
  return path.replaceAll('\\', '/');
}

/**
 * Whether a project path belongs to the tests rather than the program, by the conventions
 * the Levels use: Maven's src/test/ tree, a test/ or tests/ folder, a *.test.js or *.test.ts file, or a test_*.py file.
 * That covers test code and its fixtures (JSON, SQL, properties) alike.
 */
export function isInTestTree(path: string): boolean {
  const normalized = normalize(path);
  return TEST_TREE.some((pattern) => pattern.test(normalized));
}

/** Test code only, without the fixtures and resources that sit beside it. */
export function isTestCode(path: string): boolean {
  return isInTestTree(path) && CODE_FILE.test(normalize(path));
}
