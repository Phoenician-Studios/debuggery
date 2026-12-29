import { useState } from 'react';
import { incidentHref, incidentsHref, levelHref } from '../addresses/hrefs.ts';
import { loadBestScores, saveBestScore } from '../best-scores/bestScores.ts';
import { findIncident, incidents } from '../catalog/incidents.ts';
import { levels } from '../catalog/levels.ts';
import { ListNav } from '../list-nav/ListNav.tsx';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import IncidentPage from './IncidentPage.tsx';

interface IncidentSectionProps {
  incidentId: string;
  /** Where progress is kept. The browser's storage unless a test says so. */
  store?: ClearableStore;
  /** Called once a resolved incident is in the store. */
  onProgress?: () => void;
}

/** The page of one incident, with the way to the others. */
export default function IncidentSection({
  incidentId,
  store: givenStore,
  onProgress,
}: IncidentSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const isTakenOver = useIsTakenOver();
  const incident = findIncident(incidentId);
  const list = { name: 'All incidents', href: incidentsHref };
  if (!incident) {
    return <LostScreen message={`There’s no incident called “${incidentId}”.`} nearby={list} />;
  }

  const isDone = (id: string) => loadBestScores(store)[id] !== undefined;
  const easierBug = levels.find(
    ({ id, difficulty }) => difficulty === 'easy' && !(isTakenOver && isDone(id)),
  );
  return (
    <>
      <ListNav
        key={`nav-${incident.id}`}
        list={{ ...list, items: incidents, hrefOf: incidentHref, isDone, doneWord: 'Resolved' }}
        currentId={incident.id}
      />
      <IncidentPage
        key={incident.id}
        incidentId={incident.id}
        store={store}
        easierBug={easierBug ? { href: levelHref(easierBug.id) } : null}
        onAction={() => countStart(store, incident.id)}
        onResolved={(id, score) => {
          countSolve(store, id);
          saveBestScore(store, id, score);
          onProgress?.();
        }}
      />
    </>
  );
}
