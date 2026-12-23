import { parser } from '@lezer/javascript';

/**
 * Lists what compiled code asks for through `require`, in order. It reads the syntax tree, so
 * a `require` in a comment or a string doesn't count.
 */
export function requiredModules(code: string): string[] {
  const specifiers: string[] = [];
  parser.parse(code).iterate({
    enter: ({ name, node }) => {
      if (name !== 'CallExpression') return;
      const callee = node.firstChild;
      const argument = node.getChild('ArgList')?.getChild('String');
      if (callee?.name !== 'VariableName' || !argument) return;
      if (code.slice(callee.from, callee.to) !== 'require') return;
      specifiers.push(code.slice(argument.from + 1, argument.to - 1));
    },
  });
  return specifiers;
}
