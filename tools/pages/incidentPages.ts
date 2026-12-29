import type { IncidentRecording } from '../../web/src/catalog/incidentRecording.ts';
import { conceptName } from '../../web/src/concepts/concepts.ts';
import type { Answers } from './answers.ts';
import { neededWords } from './neededWords.ts';
import { openingOf } from './page.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

const descriptionLength = 160;

/** A page for every incident, with its alert and which evidence there is. */
export async function incidentPages(load: LoadModule): Promise<SitePage[]> {
  const { incidents, pageKind } = await load<typeof import('../../web/src/catalog/incidents.ts')>(
    '/src/catalog/incidents.ts',
  );
  const { loadIncident } = await load<typeof import('../../web/src/incidents/loadIncident.ts')>(
    '/src/incidents/loadIncident.ts',
  );
  const { incidentHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return Promise.all(
    incidents.map(async ({ id, title, alert }) => {
      const address = incidentHref(id);
      return {
        address,
        title: `${title} · ${pageKind}`,
        description: openingOf(alert.message, descriptionLength),
        modules: ['src/incidents/openBuiltIncident.tsx', `src/incidents/recordings/${id}.json`],
        answers: {
          ...answersTo(await loadIncident(id)),
          neededWords: neededWords[address] ?? [],
        },
      };
    }),
  );
}

function answersTo(incident: IncidentRecording): Omit<Answers, 'neededWords'> {
  const { topics, concepts, fixes, preventions, leads, timeline, title, alert } = incident;
  return {
    names: [...topics, ...concepts.map(conceptName)],
    texts: [
      incident.explanation,
      incident.bestPractice,
      incident.impact,
      ...incident.hints,
      ...leads.map(({ reply }) => reply),
      ...fixes.flatMap(({ summary, result }) => [summary, result]),
      ...preventions.flatMap(({ summary, tradeoff }) => [summary, tradeoff]),
      ...timeline.map(({ text }) => text),
    ],
    code: fixes.map(({ snippet }) => snippet).join('\n'),
    given: [title, alert.message],
  };
}
