interface PinButtonProps {
  isPinned: boolean;
  /** Tells screen reader users which of the many Pin buttons this is. */
  what: string;
  onClick: () => void;
}

export function PinButton({ isPinned, what, onClick }: PinButtonProps) {
  return (
    <button
      type="button"
      className="pin-button"
      aria-pressed={isPinned}
      aria-label={`Pin ${what}`}
      onClick={onClick}
    >
      {isPinned ? 'Pinned' : 'Pin'}
    </button>
  );
}
