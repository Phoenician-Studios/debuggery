import type { Ref } from 'react';
import { CopyableText } from '../CopyableText.tsx';
import { interviewHref } from '../addresses/hrefs.ts';
import type { ClearableStore } from '../storage/store.ts';
import { nextInList } from '../next-step/nextInList.ts';
import { NextStep } from '../next-step/NextStep.tsx';
import { PartHeading } from '../parts/PartHeading.tsx';
import { finishedInterviewIds, toPractice, type Answers, type PracticeTopic } from './answers.ts';
import { answersAsText } from './answersAsText.ts';
import { interviews } from '../catalog/interviews.ts';
import type { Interview } from './interview.ts';

interface InterviewEndProps {
  interview: Interview;
  answers: Answers;
  store: ClearableStore;
  headingRef: Ref<HTMLHeadingElement>;
}

/** As many pages as someone will really read next. The others are folded away. */
const shownFirst = 3;

/** What to take along from an interview, once every step has been compared. */
export function InterviewEnd({ interview, answers, store, headingRef }: InterviewEndProps) {
  const missed = toPractice(interview, answers);
  const written = answersAsText(interview, answers);
  const next = nextInList(interviews, interview.id, (id) =>
    finishedInterviewIds(store).includes(id),
  );
  return (
    <section className="interview__end prose" aria-labelledby="interview-end">
      <h2 id="interview-end" ref={headingRef} tabIndex={-1}>
        Your interview
      </h2>
      <PartHeading kind="task" level={3}>
        What to practice next
      </PartHeading>
      {missed.length === 0 ? (
        <p>You had every point. Try it again in a week, out loud and with a clock.</p>
      ) : (
        <>
          <p>These are the points you didn’t check off, by the page that explains them.</p>
          <TopicList topics={missed.slice(0, shownFirst)} />
          {missed.length > shownFirst && (
            <details>
              <summary>Show the rest</summary>
              <TopicList topics={missed.slice(shownFirst)} />
            </details>
          )}
        </>
      )}
      <PartHeading kind="report" level={3}>
        Common mistakes with this question
      </PartHeading>
      <ul>
        {interview.commonMistakes.map((mistake) => (
          <li key={mistake}>{mistake}</li>
        ))}
      </ul>
      {written && (
        <>
          <PartHeading kind="evidence" level={3}>
            What you wrote
          </PartHeading>
          <CopyableText
            text={written}
            label="Your answers"
            buttonName="Copy my answers"
            copiedMessage="Copied"
          />
        </>
      )}
      <NextStep
        store={store}
        currentId={`interview:${interview.id}`}
        inList={next && { label: `Next interview: ${next.title}`, href: interviewHref(next.id) }}
        finished="You’ve done every system design interview."
      />
    </section>
  );
}

function TopicList({ topics }: { topics: readonly PracticeTopic[] }) {
  return (
    <ul className="interview__missed">
      {topics.map(({ practice, points }) => (
        <li key={practice.href}>
          <a href={practice.href}>{practice.name}</a>
          <ul>
            {points.map(({ id, text }) => (
              <li key={id}>{text}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
