const passed = '✓ ';

/**
 * Compares the tests of a Java or Python solution with the ones in TypeScript, which are listed by
 * name in problem.json. `printed` has a line for each test that ran, as our two test runners write it.
 */
export function testMistakes(names: readonly string[], printed: string): string[] {
  const lines = printed.trimEnd().split('\n');
  if (!lines.every((line) => line.startsWith(passed))) {
    return [`Its tests don't pass:\n${printed.trimEnd()}`];
  }
  const ran = lines.map((line) => line.slice(passed.length));
  const missing = names.filter((name) => !ran.some((test) => isSameName(name, test)));
  const extra = ran.filter((test) => !names.some((name) => isSameName(name, test)));
  return [
    ...missing.map((name) => `It has no test for “${name}”`),
    ...extra.map((test) => `Its test ${test} has no counterpart in TypeScript`),
  ];
}

/** A test is a sentence in TypeScript, `camelCase()` in Java and `test_snake_case` in Python. */
function isSameName(sentence: string, methodName: string): boolean {
  return lettersOf(sentence) === lettersOf(methodName.replace(/^test_/, ''));
}

const lettersOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
