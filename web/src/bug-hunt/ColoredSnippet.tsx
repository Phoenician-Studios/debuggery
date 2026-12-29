import { CodeSnippet } from '../code/CodeSnippet.tsx';
import { colorCode } from '../code/colorCode.ts';

/**
 * Colors code the player wrote, which CI never saw. It needs the editor's parser, so it's
 * loaded on its own; by the time it's needed, the editor has usually brought the parser in.
 */
export default function ColoredSnippet({ code }: { code: string }) {
  return <CodeSnippet code={code} colored={colorCode(code, 'typescript')} />;
}
