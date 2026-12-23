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

/** Downloads everything on one topic's page. `openTopicContent` is the one for the page itself. */
export async function loadTopicContent(id: string): Promise<TopicContent> {
  const load = contents[`../../../dsa/${id}/topic.json`];
  if (!load) throw new Error(`There is no topic called ${id}`);
  return load();
}
