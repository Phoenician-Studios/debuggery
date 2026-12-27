const passed = '✓ ';

/** The names that tests have in another language. `null` means that it can't have the test. */
export type OtherNames = Readonly<Record<string, string | null>>;

/**
 * Compares the tests of a Java or Python solution with the ones in TypeScript, which are listed by
 * name in problem.json. `printed` has a line for each test that ran, as our two test runners write
 * it, and `different` has the tests whose name in TypeScript doesn't fit this language.
 */
export function testMistakes(
  names: readonly string[],
  printed: string,
  different: OtherNames = {},
): string[] {
  const lines = printed.trimEnd().split('\n');
  if (!lines.every((line) => line.startsWith(passed))) {
    return [`Its tests don't pass:\n${printed.trimEnd()}`];
  }
  const ran = lines.map((line) => line.slice(passed.length));
  const expected = names
    .map((name) => (name in different ? different[name] : name))
    .filter((name) => typeof name === 'string');
  return [
    ...expected
      .filter((name) => !ran.some((test) => isSameName(name, test)))
      .map((name) => `It has no test for “${name}”`),
    ...ran
      .filter((test) => !expected.some((name) => isSameName(name, test)))
      .map((test) => `Its test ${test} has no counterpart in TypeScript`),
    ...Object.keys(different)
      .filter((name) => !names.includes(name))
      .map((name) => `differentTests.ts has “${name}”, which isn’t one of its tests`),
  ];
}

/** A test is a sentence in TypeScript, `camelCase()` in Java and `test_snake_case` in Python. */
function isSameName(sentence: string, methodName: string): boolean {
  return lettersOf(sentence) === lettersOf(methodName.replace(/^test_/, ''));
}

const lettersOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
