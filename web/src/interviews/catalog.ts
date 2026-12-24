import type { InterviewSummary } from './interview.ts';

export const newsFeedSummary: InterviewSummary = {
  id: 'news-feed',
  title: 'Design a news feed',
  question:
    'People follow each other, post short texts with pictures, and open a feed with the newest posts of everyone they follow.',
};

/** In the order to practice them. */
export const interviews: readonly InterviewSummary[] = [newsFeedSummary];
