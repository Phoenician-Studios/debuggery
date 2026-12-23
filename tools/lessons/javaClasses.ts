/** Finds the classes to run in the source of a Java example. */

/** The first class with a `main` method, which is where a program starts. */
export function mainClassOf(code: string): string | undefined {
  const beforeMain = code.split(/^ +static void main\(/m, 2);
  if (beforeMain.length < 2) return undefined;
  return [...(beforeMain[0] ?? '').matchAll(/^class (\w+)/gm)].at(-1)?.[1];
}

/** The JUnit classes. They're recognised by a name that ends in `Test`. */
export function testClassesOf(code: string): string[] {
  return [...code.matchAll(/^class (\w+Test) /gm)].map(([, name]) => name ?? '');
}
