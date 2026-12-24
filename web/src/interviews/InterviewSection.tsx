import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { interviewPracticeHref } from '../practice/practiceRoute.ts';
import { InterviewScreen } from './InterviewScreen.tsx';
import { newsFeed } from './news-feed/newsFeed.ts';

interface InterviewSectionProps {
  interviewId: string;
  store: KeyValueStore;
}

/** The page of one System design interview. */
export default function InterviewSection({ interviewId, store }: InterviewSectionProps) {
  if (interviewId === newsFeed.id) return <InterviewScreen interview={newsFeed} store={store} />;
  return (
    <LostScreen
      message={`There’s no system design interview called “${interviewId}”.`}
      nearby={{ name: 'Interview practice', href: interviewPracticeHref }}
    />
  );
}
