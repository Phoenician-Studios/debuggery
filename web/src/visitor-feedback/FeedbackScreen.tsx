import { useRef, useState } from 'react';
import { feedbackKinds, feedbackSchema, type FeedbackKind } from '../../../shared/feedback.ts';
import { maxMessageLength } from '../../../shared/visitorMessage.ts';
import { privacyHref, supportHref } from '../addresses/hrefs.ts';
import { AboutPage } from '../message-form/AboutPage.tsx';
import { FormPage } from '../message-form/FormPage.tsx';
import { SentHeading } from '../message-form/SentHeading.tsx';
import { sendFeedback, type SendOutcome } from './feedbackApi.ts';
import { kindNames } from './kindNames.ts';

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
  const [isSent, setIsSent] = useState(false);
  return (
    <FormPage title="Feedback" page={page}>
      {isSent ? (
        <Thanks onAnother={() => setIsSent(false)} />
      ) : (
        <FeedbackForm page={page} onSent={() => setIsSent(true)} />
      )}
    </FormPage>
  );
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
      <p>
        Tell us what’s broken, confusing or missing. We read all of it, but we can’t write back. If
        you need an answer, <a href={supportHref(page ?? '')}>send a support ticket</a>.
      </p>
      <fieldset className="message-form__kinds">
        <legend>What is it?</legend>
        {feedbackKinds.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="kind"
              value={id}
              checked={kind === id}
              aria-disabled={isSending}
              onChange={() => !isSending && setKind(id)}
            />
            {kindNames[id]}
          </label>
        ))}
      </fieldset>

      <label className="message-form__label" htmlFor="feedback-message">
        Your message
      </label>
      <textarea
        id="feedback-message"
        ref={messageRef}
        value={message}
        maxLength={maxMessageLength}
        required
        readOnly={isSending}
        aria-describedby="feedback-note"
        onChange={(event) => setMessage(event.target.value)}
      />
      <p id="feedback-note" className="message-form__note">
        We don’t ask who you are. Leave out anything private.{' '}
        <a href={privacyHref}>What we store</a>
      </p>

      {aboutPage && (
        <AboutPage
          page={aboutPage}
          isSending={isSending}
          onLeaveOut={() => {
            setAboutPage(null);
            messageRef.current?.focus();
          }}
        />
      )}

      <p className="message-form__problem" role="alert">
        {problem}
      </p>
      <button type="submit" className="button" aria-disabled={isSending}>
        {isSending ? 'Sending…' : 'Send feedback'}
      </button>
    </form>
  );
}

function Thanks({ onAnother }: { onAnother: () => void }) {
  return (
    <>
      <SentHeading>Thanks, we’ve got it</SentHeading>
      <p>If it’s something we can fix or build, it goes on our list.</p>
      <button type="button" className="button button--quiet" onClick={onAnother}>
        Send something else
      </button>
    </>
  );
}
