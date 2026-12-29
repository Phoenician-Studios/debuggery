import { topicHref } from '../addresses/hrefs.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import type { Suggester } from '../next-step/suggesterContext.ts';
import { findTopic, topics } from '../catalog/topics.ts';
import { loadTopicContent } from './loadTopicContent.ts';
import TopicScreen from './TopicScreen.tsx';
import '../practice/practice.css';
import './dsa.css';

/** Gets a topic ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltTopic(
  topicId: string,
  loadSuggest: Suggester['load'],
): Promise<BuiltPage> {
  const topic = findTopic(topicId);
  if (!topic) throw new Error(`There’s no topic called ${topicId}`);
  const content = await loadTopicContent(topicId);
  if (topic === topics.at(-1)) await loadSuggest();
  return {
    address: topicHref(topic),
    render: ({ store, route }) => (
      <TopicScreen
        topic={topic}
        content={content}
        store={store}
        language={route.screen === 'topic' ? route.language : undefined}
      />
    ),
  };
}
