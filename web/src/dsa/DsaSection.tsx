import { lazy, Suspense, useState } from 'react';
import { Loading } from '../Loading.tsx';
import { LostScreen } from '../LostScreen.tsx';
import { browserStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { replaceAddress } from '../addresses/currentAddress.ts';
import { topicHref, topicsHref } from '../addresses/hrefs.ts';
import type { Route } from '../addresses/route.ts';
import { loadPageFile } from '../loadPageFile.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { findTopic } from './catalog.ts';
import type { LoadContent } from './openTopicContent.ts';
import type { LanguageId } from './languages.ts';
import { readSavedLanguage, saveLanguage } from './savedLanguage.ts';
import { subjects } from './subjects.ts';
import { TopicsScreen } from './TopicsScreen.tsx';
import '../practice/practice.css';
import './dsa.css';

// The list has no code on it, so it doesn't wait for the editor.
const TopicScreen = lazy(() => loadPageFile('dsa-topic', () => import('./TopicScreen.tsx')));

interface DsaSectionProps {
  route: Extract<Route, { screen: 'topics' | 'topic' }>;
  /** Where the chosen language is kept. The browser's storage unless a test says so. */
  store?: KeyValueStore;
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
  const chosen = route.language ?? readSavedLanguage(store);
  if (route.screen === 'topics') {
    return (
      <TopicsScreen
        subject={subjects[route.subject]}
        language={chosen}
        onLanguageChange={(language) => {
          saveLanguage(store, language);
          replaceAddress(topicsHref(route.subject, language));
        }}
      />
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

  const changeLanguage = (language: LanguageId) => {
    saveLanguage(store, language);
    // Replaces the address, so Back leaves the page instead of going through every language.
    replaceAddress(topicHref(topic, language));
  };

  return (
    <Suspense fallback={<Loading shape="article" />}>
      <TopicScreen
        key={topic.id}
        topic={topic}
        language={chosen}
        store={store}
        onLanguageChange={changeLanguage}
        startRun={startRun}
        loadContent={loadContent}
      />
    </Suspense>
  );
}
