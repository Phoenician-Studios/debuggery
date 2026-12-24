import { useEffect, useId, useState, type ReactNode } from 'react';
import { PartHeading } from '../parts/PartHeading.tsx';
import './experiments.css';

/** Someone who types 5000 passes 5, 50 and 500 on the way, and only the last one is news. */
const settledAfterMs = 700;

interface ExperimentFrameProps {
  /** What the reader finds out by changing things. */
  question: string;
  /** What the model assumes, and what to try. */
  about: string;
  /** The settings. */
  children: ReactNode;
  /** The main result, as a sentence. */
  result: string;
  /** What else came of the settings. */
  details: string;
  /** What the reader just did, to say before the result. For steps that leave the result as it was. */
  lastStep?: string | undefined;
  picture: ReactNode;
}

/** A small model inside a lesson: a few settings, and what they lead to, which follows at once. */
export function ExperimentFrame(props: ExperimentFrameProps) {
  const { question, about, children, result, details, lastStep, picture } = props;
  const headingId = useId();
  return (
    <section className="experiment" aria-labelledby={headingId}>
      <PartHeading kind="task" level={3} id={headingId}>
        {question}
      </PartHeading>
      <p className="experiment__about">{about}</p>
      <div className="experiment__settings">{children}</div>
      <p className="experiment__result">
        <strong>{result}</strong> {details}
      </p>
      <p role="status" className="visually-hidden">
        {useSettledChange([lastStep, result, details].filter(Boolean).join(' '))}
      </p>
      {picture}
    </section>
  );
}

/** Empty until the text first changes, and then the latest one that has stood for a moment. */
function useSettledChange(text: string): string {
  const [first] = useState(text);
  const [settled, setSettled] = useState('');
  useEffect(() => {
    if (text === first && settled === '') return undefined;
    const timer = setTimeout(() => setSettled(text), settledAfterMs);
    return () => clearTimeout(timer);
  }, [text, first, settled]);
  return settled;
}
