import type { ClearableStore } from '../storage/store.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { interviewPracticeHref } from '../addresses/hrefs.ts';
import { chatApp } from './chat-app/chatApp.ts';
import { InterviewScreen } from './InterviewScreen.tsx';
import { newsFeed } from './news-feed/newsFeed.ts';
import { rateLimiter } from './rate-limiter/rateLimiter.ts';

interface InterviewSectionProps {
  interviewId: string;
  store: ClearableStore;
}

/** The page of one System design interview. */
export default function InterviewSection({ interviewId, store }: InterviewSectionProps) {
  const interview = [rateLimiter, newsFeed, chatApp].find(({ id }) => id === interviewId);
  // Each interview keeps its own answers, so another one starts from scratch.
  if (interview) return <InterviewScreen key={interview.id} interview={interview} store={store} />;
  return (
    <LostScreen
      message={`There’s no system design interview called “${interviewId}”.`}
      nearby={{ name: 'Interview practice', href: interviewPracticeHref }}
    />
  );
}
