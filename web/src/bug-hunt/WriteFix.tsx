import { lazy, Suspense, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { FallbackBoundary } from '../practice/FallbackBoundary.tsx';

// The editor and the Runner are big, and only JavaScript and TypeScript Levels need them.
const WrittenFixEditor = lazy(() => import('./WrittenFixEditor.tsx'));

type WriteFixProps = ComponentProps<typeof WrittenFixEditor> & {
  /** The same file to read, for when the editor can't be downloaded. */
  code: ReactNode;
};

/** The faulty file, in the place where it was, now ready to be changed. */
export function WriteFix({ code, ...editor }: WriteFixProps) {
  return (
    <FallbackBoundary
      fallback={
        <>
          <p className="notice" role="alert">
            The editor didn’t load, so this bug can only be fixed by picking a fix for now.
          </p>
          {code}
        </>
      }
    >
      <Suspense fallback={<LoadingEditor code={code} />}>
        <WrittenFixEditor {...editor} />
      </Suspense>
    </FallbackBoundary>
  );
}

/** Only says so once loading takes long enough to notice. */
function LoadingEditor({ code }: { code: ReactNode }) {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <p role="status" className="visually-hidden">
        {isSlow && 'Loading the editor…'}
      </p>
      {code}
    </>
  );
}
