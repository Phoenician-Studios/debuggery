import { useEffect, useRef, type ReactNode } from 'react';

interface FixPanelProps {
  /** The line that needs fixing, so nobody has to look for it again. */
  foundLine: ReactNode;
  children: ReactNode;
}

/** Where the player decides how to fix the bug once they've found it. */
export function FixPanel({ foundLine, children }: FixPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // On a phone this appears above the code, which may be scrolled out of view on a long file.
    headingRef.current?.focus();
  }, []);

  return (
    <section className="fix-panel" aria-labelledby="fix-panel-heading">
      <h2 id="fix-panel-heading" ref={headingRef} tabIndex={-1}>
        How would you fix it?
      </h2>
      {foundLine}
      {children}
    </section>
  );
}
