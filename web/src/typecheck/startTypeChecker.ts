import { checkResponseSchema, type CheckRequest, type CodeError } from './codeError.ts';

export interface TypeChecker {
  /** Rejects if the checker couldn't be loaded. Never settles once it has been stopped. */
  check: (code: string) => Promise<readonly CodeError[]>;
  stop: () => void;
}

interface Pending {
  resolve: (errors: readonly CodeError[]) => void;
  reject: (reason: Error) => void;
}

function createTypeWorker(): Worker {
  return new Worker(new URL('./typeWorker.ts', import.meta.url), { type: 'module' });
}

/**
 * Starts TypeScript in a Worker, because the compiler is a large download and can take a moment
 * to check the code. The page stays quick either way.
 */
export function startTypeChecker(createWorker: () => Worker = createTypeWorker): TypeChecker {
  const worker = createWorker();
  const pending = new Map<number, Pending>();
  let lastId = 0;
  let failure: Error | undefined;

  worker.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
    const { id, errors } = checkResponseSchema.parse(data);
    pending.get(id)?.resolve(errors);
    pending.delete(id);
  });
  worker.addEventListener('error', () => {
    failure = new Error("The type checker isn't available");
    for (const { reject } of pending.values()) reject(failure);
    pending.clear();
  });

  return {
    check: (code) =>
      new Promise((resolve, reject) => {
        if (failure) return reject(failure);
        lastId += 1;
        pending.set(lastId, { resolve, reject });
        worker.postMessage({ id: lastId, code } satisfies CheckRequest);
      }),
    stop: () => worker.terminate(),
  };
}
