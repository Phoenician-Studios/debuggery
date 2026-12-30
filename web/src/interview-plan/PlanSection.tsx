import { useState } from 'react';
import { flushSync } from 'react-dom';
import type { ClearableStore } from '../storage/store.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { interviewPracticeHref } from '../addresses/hrefs.ts';
import { choiceAsText, firstChoice, loadChoice, saveChoice, type PlanChoice } from './choice.ts';
import { finishedIn } from '../study-pages/finished.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { PlanDays } from './PlanDays.tsx';
import { PlanForm } from './PlanForm.tsx';
import { RemovePlan } from './RemovePlan.tsx';
import '../practice/practice.css';
import './interview-plan.css';

/** What to do each day until an interview, or the questions that decide it. */
export default function PlanSection({ store }: { store: ClearableStore }) {
  const headingRef = usePageHeading();
  const [choice, setChoice] = useState(() => loadChoice(store));
  const [isChanging, setIsChanging] = useState(choice === null);

  function change(chosen: PlanChoice | null) {
    saveChoice(store, chosen);
    // Whatever had focus has to be gone first. An open dialog keeps the page behind it from taking it.
    flushSync(() => {
      setChoice(chosen);
      setIsChanging(chosen === null);
    });
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="plan">
      <a className="back-link" href={interviewPracticeHref}>
        ← Interview practice
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Interview plan
      </h1>
      {choice === null || isChanging ? (
        <PlanForm initial={choice ?? firstChoice} onMake={change} />
      ) : (
        <>
          <p className="plan__choice">
            {choiceAsText(choice)}.{' '}
            <button type="button" className="text-button" onClick={() => setIsChanging(true)}>
              Change
            </button>
          </p>
          <PlanDays
            choice={choice}
            finished={finishedIn(store)}
            onFollow={() => saveCurrentPath(store, null)}
          />
          <RemovePlan onRemove={() => change(null)} />
        </>
      )}
    </div>
  );
}
