import { lazy, Suspense, useState } from 'react';
import { topicHref, topicsHref } from '../addresses/hrefs.ts';
import type { Route } from '../addresses/route.ts';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import { Loading } from '../Loading.tsx';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { MovedPage } from '../page-loading/MovedPage.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { findTopic } from '../catalog/topics.ts';
import type { LoadContent } from './openTopicContent.ts';
import { subjectOf, subjects } from '../subjects/topicSubjects.ts';
import { TopicsScreen } from './TopicsScreen.tsx';
import '../practice/practice.css';
import './dsa.css';

// The list has no code on it, so it doesn't wait for the editor.
const TopicPage = lazy(() => loadPageFile('dsa-topic', () => import('./TopicPage.tsx')));

interface DsaSectionProps {
  route: Extract<Route, { screen: 'topics' | 'topic' }>;
  /** Where the chosen language is kept. The browser's storage unless a test says so. */
  store?: ClearableStore;
  startRun?: StartRun;
  loadContent?: LoadContent;
}

export default function DsaSection({
  route,
  store: givenStore,
  startRun,
  loadContent,
}: DsaSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  if (route.screen === 'topics') {
    return (
      <TopicsScreen subject={subjects[route.subject]} language={route.language} store={store} />
    );
  }

  const topic = findTopic(route.topicId);
  if (!topic) {
    return (
      <LostScreen
        message={`There’s no page called “${route.topicId}”.`}
        nearby={{
          name: subjects[route.subject].title,
          href: topicsHref(route.subject, route.language),
        }}
      />
    );
  }

  const { id: subject } = subjectOf(topic.kind);
  if (subject !== route.subject) return <MovedPage to={topicHref(topic, route.language)} />;

  return (
    <Suspense fallback={<Loading shape="article" />}>
      <TopicPage
        key={topic.id}
        topic={topic}
        language={route.language}
        store={store}
        startRun={startRun}
        loadContent={loadContent}
      />
    </Suspense>
  );
}
