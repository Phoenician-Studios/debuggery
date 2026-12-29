import { useEffect, useRef, type ReactNode } from 'react';

/** Takes the focus from the form it replaces, so a screen reader says that the message was sent. */
export function SentHeading({ children }: { children: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <h2 ref={headingRef} tabIndex={-1}>
      {children}
    </h2>
  );
}
