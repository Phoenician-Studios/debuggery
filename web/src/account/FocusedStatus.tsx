import { useLayoutEffect, useRef } from 'react';

export interface AccountMessage {
  text: string;
  /** For what everybody else can see on the page. */
  isForScreenReaders?: boolean;
}

interface FocusedStatusProps {
  message: AccountMessage | null;
  className: string;
}

/** Takes the focus when it has something to say, because the button that led to it may be gone. */
export function FocusedStatus({ message, className }: FocusedStatusProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  // As the message appears, so there's no moment when the focus is nowhere.
  useLayoutEffect(() => {
    if (message) ref.current?.focus();
  }, [message]);
  if (!message) return null;
  return (
    <p
      ref={ref}
      className={message.isForScreenReaders ? 'visually-hidden' : className}
      role="status"
      tabIndex={-1}
    >
      {message.text}
    </p>
  );
}
