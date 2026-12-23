export interface Example {
  /** The lesson and the example's place in it, such as `sorting-2`. */
  name: string;
  code: string;
  output: string;
}

/** Runs one track's examples in an empty folder and says which ones the lesson gets wrong. */
export type Checker = (examples: readonly Example[], scratchDir: string) => Promise<string[]>;

/** Nothing when the lesson shows what was printed. Spaces at the end of a line don't count. */
export function difference(where: string, printed: string, shown: string): string[] {
  const tidy = (text: string) => text.replace(/[ \t]+$/gm, '').trimEnd();
  if (tidy(printed) === tidy(shown)) return [];
  return [`${where} printed:\n${printed.trimEnd()}\n\nbut the lesson shows:\n${shown}\n`];
}
