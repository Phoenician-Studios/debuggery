interface AboutPageProps {
  page: string;
  isSending: boolean;
  /** This button goes away with the page, so the focus needs somewhere else to be. */
  onLeaveOut: () => void;
}

/** Says which page goes along with the message, and lets the visitor take it off. */
export function AboutPage({ page, isSending, onLeaveOut }: AboutPageProps) {
  return (
    <p className="message-form__about">
      <span>
        About the page <code>{page}</code>
      </span>
      <button
        type="button"
        className="text-button"
        aria-disabled={isSending}
        onClick={() => !isSending && onLeaveOut()}
      >
        Leave the page out
      </button>
    </p>
  );
}
