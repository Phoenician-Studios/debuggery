import { loadPageFile } from '../page-loading/loadPageFile.ts';
import { loadTopicContent } from './loadTopicContent.ts';
import type { TopicContent } from './topic.ts';

const opened = new Map<string, Promise<TopicContent>>();

/** Has to give the same promise every time, because React's `use` waits for that one. */
export type LoadContent = (topicId: string) => Promise<TopicContent>;

export const openTopicContent: LoadContent = (id) => {
  const existing = opened.get(id);
  if (existing) return existing;
  const content = loadPageFile(`dsa.${id}`, () => loadTopicContent(id));
  opened.set(id, content);
  return content;
};
