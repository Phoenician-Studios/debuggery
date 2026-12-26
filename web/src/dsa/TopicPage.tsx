import { use, type ComponentProps } from 'react';
import { openTopicContent, type LoadContent } from './openTopicContent.ts';
import TopicScreen from './TopicScreen.tsx';

interface TopicPageProps extends Omit<ComponentProps<typeof TopicScreen>, 'content'> {
  loadContent?: LoadContent | undefined;
}

/** Opens a topic once its text and code have arrived. */
export default function TopicPage({ loadContent = openTopicContent, ...rest }: TopicPageProps) {
  return <TopicScreen {...rest} content={use(loadContent(rest.topic.id))} />;
}
