import { useState } from 'react';
import type { SupportTicket } from '../../../shared/supportTicket.ts';
import { FormPage } from '../message-form/FormPage.tsx';
import { SentHeading } from '../message-form/SentHeading.tsx';
import { SupportForm } from './SupportForm.tsx';

interface SupportScreenProps {
  /** The page the player came from, such as `/learn/java`. */
  page: string | null;
}

/** Where somebody who's stuck asks for help and gets an answer, with or without an account. */
export default function SupportScreen({ page }: SupportScreenProps) {
  const [ticket, setTicket] = useState<SupportTicket>({ email: '', message: '', page });
  const [number, setNumber] = useState<string | null>(null);
  return (
    <FormPage title="Support" page={page}>
      {number ? (
        <>
          <SentHeading>We’ve got your ticket</SentHeading>
          <p>
            Its number is <strong className="message-form__number">{number}</strong>. Mention it if
            you write to us about this again.
          </p>
          <p>
            We’ll answer at <strong className="message-form__email">{ticket.email}</strong>. That’s
            the first email you’ll get from us, so check that the address is right.
          </p>
          <button type="button" className="button button--quiet" onClick={() => setNumber(null)}>
            Send it with another address
          </button>
        </>
      ) : (
        <SupportForm
          start={ticket}
          onSent={(sentTicket, itsNumber) => {
            setTicket(sentTicket);
            setNumber(itsNumber);
          }}
        />
      )}
    </FormPage>
  );
}
