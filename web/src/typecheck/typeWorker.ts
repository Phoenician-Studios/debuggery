import libraries from 'virtual:typescript-libs';
import type { CheckRequest, CheckResponse } from './codeError.ts';
import { createTypeChecker } from './createTypeChecker.ts';

const checkTypes = createTypeChecker(libraries);

/** The Worker's side of `startTypeChecker`: code in, its type errors out. */
self.addEventListener('message', ({ data: { id, code } }: MessageEvent<CheckRequest>) => {
  self.postMessage({ id, errors: checkTypes(code) } satisfies CheckResponse);
});
