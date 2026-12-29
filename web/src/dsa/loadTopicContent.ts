import type { TopicContent } from './topic.ts';

// tools/dsa/vitePlugin.ts answers these with the rest of the topic's folder, one file each.
const contents = import.meta.glob<TopicContent>('../../../dsa/*/topic.json', {
  query: '?content',
  import: 'default',
});

/** Downloads everything on one topic's page. `openTopicContent` is the one for the page itself. */
export async function loadTopicContent(id: string): Promise<TopicContent> {
  const load = contents[`../../../dsa/${id}/topic.json`];
  if (!load) throw new Error(`There is no topic called ${id}`);
  return load();
}
