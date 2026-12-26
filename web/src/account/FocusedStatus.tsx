import { useEffect, useRef } from 'react';

interface FocusedStatusProps {
  text: string | null;
  className: string;
}

/** Takes the focus when it has something to say, because the button that led to it may be gone. */
export function FocusedStatus({ text, className }: FocusedStatusProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (text) ref.current?.focus();
  }, [text]);
  if (!text) return null;
  return (
    <p ref={ref} className={className} role="status" tabIndex={-1}>
      {text}
    </p>
  );
}
