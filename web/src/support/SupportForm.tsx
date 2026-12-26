import { useRef, useState } from 'react';
import {
  emailSchema,
  maxEmailLength,
  supportTicketSchema,
  type SupportTicket,
} from '../../../shared/supportTicket.ts';
import { maxMessageLength } from '../../../shared/visitorMessage.ts';
import { feedbackHref, privacyHref } from '../addresses/hrefs.ts';
import { AboutPage } from '../message-form/AboutPage.tsx';
import { sendTicket, type Refusal } from './supportApi.ts';

const problemText: Record<'email' | 'message' | Refusal, string> = {
  email: 'Write your email address, such as sam@example.com.',
  message: 'Write a few words first.',
  'too-many':
    'We just got several tickets from your network. What you wrote is still here. Wait a minute, then send it again.',
  'full-today':
    'We can’t take any more support tickets today. What you wrote is still here. Copy it, and try again tomorrow.',
  failed: 'That didn’t send. What you wrote is still here. Check your connection and try again.',
};

type Problem = keyof typeof problemText;

interface SupportFormProps {
  /** What's in the form when it opens. It has an address when the player comes back to change it. */
  start: SupportTicket;
  onSent: (ticket: SupportTicket, number: string) => void;
}

export function SupportForm({ start, onSent }: SupportFormProps) {
  const [email, setEmail] = useState(start.email);
  const [message, setMessage] = useState(start.message);
  const [aboutPage, setAboutPage] = useState(start.page);
  const [isSending, setIsSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // While a ticket is on its way, nothing can be changed, because a change wouldn't be sent. The
  // controls aren't disabled for that: it would drop the focus.
  async function handleSend() {
    if (isSending) return;
    const { data: ticket } = supportTicketSchema.safeParse({ email, message, page: aboutPage });
    if (!ticket) {
      const isEmailMissing = !emailSchema.safeParse(email).success;
      setProblem(isEmailMissing ? 'email' : 'message');
      (isEmailMissing ? emailRef : messageRef).current?.focus();
      return;
    }
    setProblem(null);
    setIsSending(true);
    const outcome = await sendTicket(ticket);
    setIsSending(false);
    if ('number' in outcome) onSent(ticket, outcome.number);
    else setProblem(outcome.refusal);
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
        Can’t sign in, missing some progress or stuck on something? Write to us, and we’ll answer by
        email. You don’t need an account.
      </p>
      <p>
        If you don’t need an answer, <a href={feedbackHref(start.page ?? '')}>send feedback</a>{' '}
        instead. That’s anonymous.
      </p>

      <label className="message-form__label" htmlFor="support-email">
        Your email address
      </label>
      <input
        id="support-email"
        ref={emailRef}
        type="email"
        autoComplete="email"
        autoFocus={start.email !== ''}
        value={email}
        maxLength={maxEmailLength}
        required
        readOnly={isSending}
        aria-invalid={problem === 'email'}
        aria-describedby="support-email-problem support-email-note"
        onChange={(event) => {
          setEmail(event.target.value);
          setProblem(null);
        }}
      />
      <p id="support-email-problem" className="message-form__problem">
        {problem === 'email' && problemText.email}
      </p>
      <p id="support-email-note" className="message-form__note">
        We only use it to answer you. <a href={privacyHref}>What we store</a>
      </p>

      <label className="message-form__label" htmlFor="support-message">
        How can we help?
      </label>
      <textarea
        id="support-message"
        ref={messageRef}
        value={message}
        maxLength={maxMessageLength}
        required
        readOnly={isSending}
        aria-invalid={problem === 'message'}
        aria-describedby="support-message-problem support-message-note"
        onChange={(event) => {
          setMessage(event.target.value);
          setProblem(null);
        }}
      />
      <p id="support-message-problem" className="message-form__problem">
        {problem === 'message' && problemText.message}
      </p>
      <p id="support-message-note" className="message-form__note">
        Say what you did, what you expected and what happened instead. Leave out passwords.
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
        {problem && problem !== 'email' && problem !== 'message' && problemText[problem]}
      </p>
      <button type="submit" className="button" aria-disabled={isSending}>
        {isSending ? 'Sending…' : 'Send ticket'}
      </button>
    </form>
  );
}
