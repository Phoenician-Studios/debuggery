import { topicSpecSchema, type TopicSpec } from './topicSpec.ts';

const specs = import.meta.glob<unknown>('../../../dsa/*/topic.json', {
  eager: true,
  import: 'default',
});

/** Every topic, in reading order. */
export const topics: readonly TopicSpec[] = Object.values(specs)
  .map((spec) => topicSpecSchema.parse(spec))
  .sort((a, b) => a.order - b.order);

export function findTopic(id: string): TopicSpec | undefined {
  return topics.find((topic) => topic.id === id);
}
