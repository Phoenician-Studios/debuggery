import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface ModalDialogProps {
  /** The id of the heading inside that names the dialog. */
  labelledBy: string;
  /** The id of what a screen reader should read out as the dialog opens. */
  describedBy?: string | undefined;
  className?: string;
  onClose: () => void;
  children: ReactNode;
}

/** A dialog that is open for as long as it's rendered. Escape and the backdrop both close it. */
export function ModalDialog({
  labelledBy,
  describedBy,
  className,
  onClose,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // Closing it, rather than only removing it, gives focus back to whatever opened it.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={className ? `modal ${className}` : 'modal'}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The dialog's content fills it, so a click on the element itself is on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
