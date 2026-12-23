import { basename } from 'node:path';
import ts from 'typescript';

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  types: [],
  strict: true,
  noEmit: true,
  skipLibCheck: true,
};

/** What the TypeScript compiler has to say about these files, one line per error. */
export function typeErrorsIn(files: readonly string[]): string[] {
  const program = ts.createProgram(files, options);
  return ts.getPreEmitDiagnostics(program).map(({ messageText, start, file }) => {
    const message = ts.flattenDiagnosticMessageText(messageText, ' ');
    if (!file || start === undefined) return message;
    return `${basename(file.fileName)}:${file.getLineAndCharacterOfPosition(start).line + 1} ${message}`;
  });
}
