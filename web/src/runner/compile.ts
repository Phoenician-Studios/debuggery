import { transform } from 'sucrase';

/** The code can't be turned into something that runs, usually because of a typo. */
export class CompileError extends Error {
  readonly path: string;
  readonly line: number | undefined;

  constructor(path: string, message: string, line?: number) {
    super(message);
    this.name = 'CompileError';
    this.path = path;
    this.line = line;
  }
}

/** Sucrase puts the path in front of its messages and the position at the end. */
const positionSuffix = /\s*\((\d+):\d+\)$/;

/**
 * Removes the types and turns imports into `require` calls. Lines keep their numbers, so an
 * error in the result points at the line the player wrote. Types aren't checked.
 */
export function compile(path: string, source: string): string {
  try {
    return transform(source, {
      transforms: ['typescript', 'imports'],
      disableESTransforms: true,
      filePath: path,
    }).code;
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    const line = positionSuffix.exec(raw)?.[1];
    const message = raw.replace(`Error transforming ${path}: `, '').replace(positionSuffix, '');
    throw new CompileError(path, message, line ? Number(line) : undefined);
  }
}
