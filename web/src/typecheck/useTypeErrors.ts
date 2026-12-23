import { useEffect, useRef, useState } from 'react';
import type { CodeError } from './codeError.ts';
import { startTypeChecker, type TypeChecker } from './startTypeChecker.ts';

/** Long enough that half a word doesn't count as a mistake. */
const pauseMs = 500;

export type StartTypeChecker = () => TypeChecker;

export type TypeReport =
  | { status: 'not-started' }
  | { status: 'loading' }
  | { status: 'unavailable' }
  /** `code` is what was checked, which may be a moment behind what's in the editor. */
  | { status: 'checked'; code: string; errors: readonly CodeError[] };

/**
 * Checks the code's types whenever the player stops typing. The checker is a large download, so
 * it waits for the first edit: someone who only reads the page never needs it.
 */
export function useTypeErrors(
  code: string,
  start: StartTypeChecker = startTypeChecker,
): TypeReport {
  const [report, setReport] = useState<TypeReport>({ status: 'not-started' });
  const [openedWith] = useState(code);
  const checker = useRef<TypeChecker | null>(null);

  useEffect(
    () => () => {
      checker.current?.stop();
      checker.current = null;
    },
    [start],
  );

  useEffect(() => {
    if (code === openedWith && !checker.current) return;
    let isCurrent = true;
    const settle = (next: TypeReport) => {
      if (isCurrent) setReport(next);
    };
    const timer = setTimeout(() => {
      if (!checker.current) {
        setReport({ status: 'loading' });
        try {
          checker.current = start();
        } catch {
          // A browser that can't start the Worker can still edit and run.
          return settle({ status: 'unavailable' });
        }
      }
      checker.current.check(code).then(
        (errors) => settle({ status: 'checked', code, errors }),
        () => settle({ status: 'unavailable' }),
      );
    }, pauseMs);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [code, openedWith, start]);

  return report;
}
