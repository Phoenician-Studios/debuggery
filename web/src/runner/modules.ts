import { compile, CompileError } from './compile.ts';

/** Modules a project can import without having a file for them, such as `node:test`. */
export type BuiltIns = Readonly<Record<string, object>>;

type ModuleBody = (
  require: (specifier: string) => unknown,
  module: { exports: object },
  exports: object,
  console: unknown,
) => Promise<void>;

const AsyncFunction = (async () => undefined).constructor as new (
  ...source: string[]
) => ModuleBody;

const requireCall = /\brequire\('([^']+)'\)/g;

interface ModuleLoaderOptions {
  files: Readonly<Record<string, string>>;
  builtIns: BuiltIns;
  /** What the project's own code sees as `console`. */
  console: unknown;
}

/**
 * Loads a project's files the way an ES module loader would: each file once, after everything
 * it imports, with top-level `await` allowed.
 */
export function createModuleLoader({ files, builtIns, console }: ModuleLoaderOptions) {
  const loaded = new Map<string, { exports: object }>();

  async function load(path: string): Promise<void> {
    if (loaded.has(path)) return;
    const source = files[path];
    if (source === undefined) throw new Error(`There's no file called ${path}`);

    const code = compile(path, source);
    const module = { exports: {} };
    // Registered before its imports load, so two files that import each other don't loop.
    loaded.set(path, module);
    for (const [, specifier = ''] of code.matchAll(requireCall)) {
      if (!builtIns[specifier]) await load(resolveImport(path, specifier, files));
    }

    const require = (specifier: string) =>
      builtIns[specifier] ?? loaded.get(resolveImport(path, specifier, files))?.exports;
    await parseBody(path, code)(require, module, module.exports, console);
  }

  return { load };
}

function parseBody(path: string, code: string): ModuleBody {
  try {
    // The block lets a project declare names such as `module` or `console` for itself.
    return new AsyncFunction(
      'require',
      'module',
      'exports',
      'console',
      `'use strict'; {${code}\n}\n//# sourceURL=${path}`,
    );
  } catch (error) {
    // Sucrase lets a few mistakes through that the JavaScript engine then refuses.
    throw new CompileError(path, error instanceof Error ? error.message : String(error));
  }
}

function resolveImport(
  fromPath: string,
  specifier: string,
  files: Readonly<Record<string, string>>,
): string {
  if (!specifier.startsWith('.')) {
    throw new CompileError(
      fromPath,
      `Can't import '${specifier}'. Packages aren't available here.`,
    );
  }
  const segments = fromPath.split('/').slice(0, -1);
  for (const segment of specifier.split('/')) {
    if (segment === '..') segments.pop();
    else if (segment !== '.') segments.push(segment);
  }
  const path = segments.join('/');
  if (files[path] === undefined) {
    throw new CompileError(fromPath, `Can't find '${specifier}'. Imports need the file extension.`);
  }
  return path;
}
