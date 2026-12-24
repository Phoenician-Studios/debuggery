import type { InterviewSummary } from './interview.ts';

export const newsFeedSummary: InterviewSummary = {
  id: 'news-feed',
  title: 'Design a news feed',
  question:
    'People follow each other, post short texts with pictures, and open a feed with the newest posts of everyone they follow.',
};

export const chatAppSummary: InterviewSummary = {
  id: 'chat-app',
  title: 'Design a chat app',
  question:
    'People send each other text messages, alone or in groups, and see whether a message was delivered and read.',
};

/** In the order to practice them. */
export const interviews: readonly InterviewSummary[] = [newsFeedSummary, chatAppSummary];
