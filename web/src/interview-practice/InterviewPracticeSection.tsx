import { useState } from 'react';
import type { KeyValueStore } from '../storage/store.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { interviewPlanHref, interviewPracticeHref, questionHref } from '../addresses/hrefs.ts';
import { findQuestion, questions, subjects } from '../catalog/questions.ts';
import { InterviewPracticeScreen } from './InterviewPracticeScreen.tsx';
import { nextQuestion, questionsAbout } from './practiceOrder.ts';
import { questionId, type QuestionSubject } from '../catalog/practiceQuestion.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import {
  loadChosenSubjects,
  loadMarks,
  saveChosenSubjects,
  saveMarks,
  withMark,
  type SelfMark,
} from '../explain-it/selfMarks.ts';
import '../practice/practice.css';
import './interview-practice.css';

interface InterviewPracticeSectionProps {
  /** Which question is open. Without one, this is the page where practice starts. */
  questionId?: string;
  /** The question was opened from the interview plan, so that's where it leads next. */
  isInPlan?: boolean | undefined;
  store: KeyValueStore;
}

/** Keeps track of one round of questions, from choosing the subjects to the last answer. */
export default function InterviewPracticeSection({
  questionId: openId,
  isInPlan = false,
  store,
}: InterviewPracticeSectionProps) {
  const [plan] = useState(() => loadChoice(store));
  const [chosen, setChosen] = useState<readonly QuestionSubject[]>(() => {
    const saved = loadChosenSubjects(store);
    return subjects.filter((subject) => saved.includes(subject));
  });
  const [marks, setMarks] = useState(() => loadMarks(store));
  const [askedIds, setAskedIds] = useState<readonly string[]>([]);
  const inRound = questionsAbout(questions, chosen);

  if (openId === undefined) {
    const isOver = askedIds.length > 0 && !nextQuestion(inRound, marks, askedIds);
    const first = nextQuestion(inRound, marks, []);
    return (
      <InterviewPracticeScreen
        plan={plan}
        chosen={chosen}
        onChoose={(subjectIds) => {
          setChosen(subjectIds);
          setAskedIds([]);
          saveChosenSubjects(store, subjectIds);
        }}
        questionCount={inRound.length}
        againCount={inRound.filter((question) => marks.again.includes(questionId(question))).length}
        isOver={isOver}
        startHref={first ? questionHref(questionId(first)) : interviewPracticeHref}
        onStart={() => setAskedIds([])}
      />
    );
  }

  const home = isInPlan
    ? { name: 'Interview plan', href: interviewPlanHref }
    : { name: 'Interview practice', href: interviewPracticeHref };
  const question = findQuestion(openId);
  if (!question) {
    return <LostScreen message="There’s no question at this address." nearby={home} />;
  }

  const next = isInPlan ? undefined : nextQuestion(inRound, marks, [...askedIds, openId]);
  return (
    <QuestionScreen
      key={openId}
      question={question}
      home={home}
      nextHref={next && questionHref(questionId(next))}
      onLeave={(mark?: SelfMark) => {
        setAskedIds([...askedIds, openId]);
        if (!mark) return;
        const updated = withMark(marks, openId, mark);
        setMarks(updated);
        saveMarks(store, updated);
      }}
    />
  );
}
