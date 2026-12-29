import type { ReactNode } from 'react';
import { homeHref, pageHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import './messageForm.css';

interface FormPageProps {
  title: string;
  /** The page the visitor came from, such as `/learn/java`. */
  page: string | null;
  children: ReactNode;
}

/** A page with a form for writing to us, and the way back to where the visitor was. */
export function FormPage({ title, page, children }: FormPageProps) {
  const headingRef = usePageHeading();
  return (
    <article className="message-form">
      <a className="back-link" href={page ? pageHref(page) : homeHref}>
        ← {page ? 'Back to where you were' : 'Home'}
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      {children}
    </article>
  );
}
