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

export const rateLimiterSummary: InterviewSummary = {
  id: 'rate-limiter',
  title: 'Design a rate limiter',
  question:
    'Our API has customers who send too many requests and slow it down for the others. Limit how many each of them can make.',
};

/** In the order to practice them, the smallest system first. */
export const interviews: readonly InterviewSummary[] = [
  rateLimiterSummary,
  newsFeedSummary,
  chatAppSummary,
];
