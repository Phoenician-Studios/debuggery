import { basename } from 'node:path';
import ts from 'typescript';

export const baseOptions: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  types: [],
  strict: true,
  skipLibCheck: true,
};

/** What the TypeScript compiler has to say about these files, one line per error. */
export function typeErrorsIn(files: readonly string[]): string[] {
  return compile(files, { ...baseOptions, noEmit: true });
}

/** Compiles the files as the options say, and returns the errors, one line each. */
export function compile(files: readonly string[], options: ts.CompilerOptions): string[] {
  const program = ts.createProgram(files, options);
  const errors = describeDiagnostics(ts.getPreEmitDiagnostics(program));
  if (!options.noEmit) program.emit();
  return errors;
}

export function describeDiagnostics(diagnostics: readonly ts.Diagnostic[]): string[] {
  return diagnostics.map(({ messageText, start, file }) => {
    const message = ts.flattenDiagnosticMessageText(messageText, ' ');
    if (!file || start === undefined) return message;
    return `${basename(file.fileName)}:${file.getLineAndCharacterOfPosition(start).line + 1} ${message}`;
  });
}
