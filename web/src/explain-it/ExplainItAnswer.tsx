import { useCallback, useState, type ReactNode } from 'react';
import type { KeyValueStore } from '../storage/store.ts';
import { interviewPracticeHref } from '../addresses/hrefs.ts';
import { questionId, type PracticeQuestion } from '../catalog/practiceQuestion.ts';
import { loadMarks, markOf, saveMarks, withMark, type SelfMark } from './selfMarks.ts';

interface ExplainItAnswerProps {
  /** The page the question is on. */
  page: Pick<PracticeQuestion, 'source' | 'pageId'>;
  store: KeyValueStore;
  /** The "Explain it" section. Its points are in a `<details>`. */
  children: ReactNode;
}

/**
 * Asks how an answer went once the points of an "Explain it" section are open. The mark is the one
 * Interview practice keeps, so nobody has to answer the same question there too.
 */
export function ExplainItAnswer({ page, store, children }: ExplainItAnswerProps) {
  const id = questionId(page);
  const [isOpen, setIsOpen] = useState(false);
  const [mark, setMark] = useState(() => markOf(loadMarks(store), id));

  // The points come as ready-made HTML, and their toggle event doesn't bubble up to here.
  const followPoints = useCallback((section: HTMLDivElement) => {
    const onToggle = ({ target }: Event) => {
      if (target instanceof HTMLDetailsElement) setIsOpen(target.open);
    };
    // In a page the build wrote, the reader can open them before the app is there.
    if (section.querySelector('details[open]')) setIsOpen(true);
    section.addEventListener('toggle', onToggle, { capture: true });
    return () => section.removeEventListener('toggle', onToggle, { capture: true });
  }, []);

  function choose(chosen: SelfMark) {
    saveMarks(store, withMark(loadMarks(store), id, chosen));
    setMark(chosen);
  }

  return (
    <div ref={followPoints}>
      {children}
      {isOpen && (
        <div className="answer-marks" role="group" aria-label="Did you cover the points?">
          <p>Did you cover the points?</p>
          <button
            type="button"
            className="button button--quiet"
            aria-pressed={mark === 'had'}
            onClick={() => choose('had')}
          >
            Yes, most of them
          </button>
          <button
            type="button"
            className="button button--quiet"
            aria-pressed={mark === 'again'}
            onClick={() => choose('again')}
          >
            Ask me again later
          </button>
          <p role="status" className="answer-marks__saved">
            {mark && <Saved mark={mark} />}
          </p>
        </div>
      )}
    </div>
  );
}

function Saved({ mark }: { mark: SelfMark }) {
  const practice = <a href={interviewPracticeHref}>Interview practice</a>;
  return mark === 'had' ? <>Saved in {practice}.</> : <>{practice} will ask you this one again.</>;
}
