import { loadPageFile } from '../loadPageFile.ts';
import { topicSpecSchema, type TopicContent, type TopicSpec } from './topic.ts';

const specs = import.meta.glob<unknown>('../../../dsa/*/topic.json', {
  eager: true,
  import: 'default',
});
// tools/dsa/vitePlugin.ts answers these with the rest of the topic's folder, one file each.
const contents = import.meta.glob<TopicContent>('../../../dsa/*/topic.json', {
  query: '?content',
  import: 'default',
});

/** Every topic, in reading order. */
export const topics: readonly TopicSpec[] = Object.values(specs)
  .map((spec) => topicSpecSchema.parse(spec))
  .sort((a, b) => a.order - b.order);

export function findTopic(id: string): TopicSpec | undefined {
  return topics.find((topic) => topic.id === id);
}

const loaded = new Map<string, Promise<TopicContent>>();

/** Has to give the same promise every time, because React's `use` waits for that one. */
export type LoadContent = (topicId: string) => Promise<TopicContent>;

export const loadTopicContent: LoadContent = (id) => {
  const existing = loaded.get(id);
  if (existing) return existing;
  const load = contents[`../../../dsa/${id}/topic.json`];
  const content = load
    ? loadPageFile(`dsa.${id}`, load)
    : Promise.reject(new Error(`There is no topic called ${id}`));
  loaded.set(id, content);
  return content;
};
