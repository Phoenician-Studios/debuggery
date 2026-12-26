import { useEffect, useRef, useState } from 'react';
import { feedbackSchema, maxFeedbackLength, type FeedbackKind } from '../../../shared/feedback.ts';
import { homeHref, privacyHref } from '../addresses/hrefs.ts';
import { movedTo } from '../addresses/route.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { sendFeedback, type SendOutcome } from './feedbackApi.ts';
import './feedback.css';

const kinds: { id: FeedbackKind; name: string }[] = [
  { id: 'bug', name: 'Something’s broken' },
  { id: 'idea', name: 'I have an idea' },
  { id: 'other', name: 'Something else' },
];

const problemText: Record<Exclude<SendOutcome, 'sent'> | 'empty', string> = {
  empty: 'Write a few words first.',
  'too-many': 'We can’t take more feedback right now. Your message is still here, so try later.',
  failed: 'That didn’t send. Your message is still here. Check your connection and try again.',
};

interface FeedbackScreenProps {
  /** The page the visitor came from, such as `/learn/java`. */
  page: string | null;
}

/** A short form for telling us what's broken or what's missing. */
export default function FeedbackScreen({ page }: FeedbackScreenProps) {
  const headingRef = usePageHeading();
  const [isSent, setIsSent] = useState(false);
  return (
    <article className="feedback-page">
      <a className="back-link" href={page ? hrefTo(page) : homeHref}>
        ← {page ? 'Back to where you were' : 'Home'}
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Feedback
      </h1>
      {isSent ? (
        <Thanks onAnother={() => setIsSent(false)} />
      ) : (
        <FeedbackForm page={page} onSent={() => setIsSent(true)} />
      )}
    </article>
  );
}

/** Pages with an address of their own have left the ones behind the #. */
function hrefTo(page: string): string {
  return movedTo(`/#${page}`) ?? `/#${page}`;
}

function FeedbackForm({ page, onSent }: FeedbackScreenProps & { onSent: () => void }) {
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [message, setMessage] = useState('');
  const [aboutPage, setAboutPage] = useState(page);
  const [isSending, setIsSending] = useState(false);
  const [problem, setProblem] = useState('');
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // While a message is on its way, nothing can be changed: a change wouldn't be sent, and the
  // thank-you would replace it. The controls aren't disabled, because that drops the focus.
  async function handleSend() {
    if (isSending) return;
    const { data: feedback } = feedbackSchema.safeParse({ kind, message, page: aboutPage });
    if (!feedback) {
      setProblem(problemText.empty);
      messageRef.current?.focus();
      return;
    }
    setProblem('');
    setIsSending(true);
    const outcome = await sendFeedback(feedback);
    setIsSending(false);
    if (outcome === 'sent') onSent();
    else setProblem(problemText[outcome]);
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void handleSend();
      }}
    >
      <p>Tell us what’s broken, confusing or missing. We read all of it.</p>
      <fieldset className="feedback-page__kinds">
        <legend>What is it?</legend>
        {kinds.map(({ id, name }) => (
          <label key={id}>
            <input
              type="radio"
              name="kind"
              value={id}
              checked={kind === id}
              aria-disabled={isSending}
              onChange={() => !isSending && setKind(id)}
            />
            {name}
          </label>
        ))}
      </fieldset>

      <label className="feedback-page__label" htmlFor="feedback-message">
        Your message
      </label>
      <textarea
        id="feedback-message"
        ref={messageRef}
        value={message}
        maxLength={maxFeedbackLength}
        required
        readOnly={isSending}
        aria-describedby="feedback-note"
        onChange={(event) => setMessage(event.target.value)}
      />
      <p id="feedback-note" className="feedback-page__note">
        We don’t ask who you are, so we can’t write back. Leave out anything private.{' '}
        <a href={privacyHref}>What we store</a>
      </p>

      {aboutPage && (
        <p className="feedback-page__about">
          <span>
            About the page <code>{aboutPage}</code>
          </span>
          <button
            type="button"
            className="text-button"
            aria-disabled={isSending}
            onClick={() => {
              if (isSending) return;
              setAboutPage(null);
              // This button is about to go, so the focus needs somewhere to be.
              messageRef.current?.focus();
            }}
          >
            Leave the page out
          </button>
        </p>
      )}

      <p className="feedback-page__problem" role="alert">
        {problem}
      </p>
      <button type="submit" className="button" aria-disabled={isSending}>
        {isSending ? 'Sending…' : 'Send feedback'}
      </button>
    </form>
  );
}

function Thanks({ onAnother }: { onAnother: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>
        Thanks, we’ve got it
      </h2>
      <p>If it’s something we can fix or build, it goes on our list.</p>
      <button type="button" className="button button--quiet" onClick={onAnother}>
        Send something else
      </button>
    </>
  );
}
