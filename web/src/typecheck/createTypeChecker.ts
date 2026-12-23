import ts from 'typescript';
import type { CodeError } from './codeError.ts';

const fileName = '/code.ts';

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  // Treats code without imports as a module too, so its names can't clash with the browser's.
  moduleDetection: ts.ModuleDetectionKind.Force,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  types: [],
  strict: true,
  noEmit: true,
  skipLibCheck: true,
};

export type CheckTypes = (code: string) => CodeError[];

/**
 * Checks one file at a time with TypeScript's own compiler. It's slow to start and quick after
 * that, so keep the function it returns.
 */
export function createTypeChecker(libraries: Readonly<Record<string, string>>): CheckTypes {
  const parsedLibraries = new Map<string, ts.SourceFile>();
  let previous: ts.Program | undefined;

  function library(name: string): ts.SourceFile | undefined {
    const text = libraries[name];
    if (text === undefined) return undefined;
    const parsed =
      parsedLibraries.get(name) ?? ts.createSourceFile(`/${name}`, text, ts.ScriptTarget.ES2023);
    parsedLibraries.set(name, parsed);
    return parsed;
  }

  return (code) => {
    const source = ts.createSourceFile(fileName, code, {
      languageVersion: ts.ScriptTarget.ES2023,
      setExternalModuleIndicator: (file) => {
        // The compiler's own way of saying "this file is a module".
        Object.assign(file, { externalModuleIndicator: true });
      },
    });
    const program = ts.createProgram({
      rootNames: [fileName],
      options,
      ...(previous && { oldProgram: previous }),
      host: {
        getSourceFile: (path) => (path === fileName ? source : library(path.slice(1))),
        fileExists: (path) => path === fileName || path.slice(1) in libraries,
        readFile: (path) => (path === fileName ? code : libraries[path.slice(1)]),
        getDefaultLibFileName: () => '/lib.es2023.d.ts',
        getDefaultLibLocation: () => '/',
        getCurrentDirectory: () => '/',
        getCanonicalFileName: (path) => path,
        useCaseSensitiveFileNames: () => true,
        getNewLine: () => '\n',
        writeFile: () => undefined,
      },
    });
    previous = program;

    // Code that doesn't parse gets misleading type errors on top, so fix the typing first.
    const unparsed = program.getSyntacticDiagnostics(source);
    const found = unparsed.length > 0 ? unparsed : program.getSemanticDiagnostics(source);
    return found.map(({ start = 0, length = 0, messageText }) => ({
      from: start,
      to: start + length,
      line: source.getLineAndCharacterOfPosition(start).line + 1,
      message: ts.flattenDiagnosticMessageText(messageText, '\n'),
    }));
  };
}
