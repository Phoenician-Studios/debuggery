import { firstParagraph } from './page.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every data structure and algorithm, and for each one about Big O. */
export async function topicPages(load: LoadModule): Promise<SitePage[]> {
  const { topics } =
    await load<typeof import('../../web/src/catalog/topics.ts')>('/src/catalog/topics.ts');
  const { loadTopicContent } = await load<typeof import('../../web/src/dsa/loadTopicContent.ts')>(
    '/src/dsa/loadTopicContent.ts',
  );
  const { subjectOf } = await load<typeof import('../../web/src/subjects/topicSubjects.ts')>(
    '/src/subjects/topicSubjects.ts',
  );
  const { topicHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return Promise.all(
    topics.map(async (topic) => ({
      address: topicHref(topic),
      title: `${topic.title} · ${subjectOf(topic.kind).title}`,
      description: firstParagraph((await loadTopicContent(topic.id)).overviewHtml),
      modules: ['src/dsa/openBuiltTopic.tsx', `../dsa/${topic.id}/topic.json?content`],
    })),
  );
}
