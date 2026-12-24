import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { labsHref } from '../practice/practiceRoute.ts';
import { chatApp } from './chat-app/chatApp.ts';
import { InterviewScreen } from './InterviewScreen.tsx';
import { newsFeed } from './news-feed/newsFeed.ts';

interface InterviewSectionProps {
  interviewId: string;
  store: KeyValueStore;
}

/** The page of one Practice interview. */
export default function InterviewSection({ interviewId, store }: InterviewSectionProps) {
  const interview = [newsFeed, chatApp].find(({ id }) => id === interviewId);
  // Each interview keeps its own answers, so another one starts from scratch.
  if (interview) return <InterviewScreen key={interview.id} interview={interview} store={store} />;
  return (
    <LostScreen
      message={`There’s no practice interview called “${interviewId}”.`}
      nearby={{ name: 'All labs', href: labsHref }}
    />
  );
}
