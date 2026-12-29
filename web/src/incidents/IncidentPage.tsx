import { useState } from 'react';
import type { IncidentRecording } from '../catalog/incidentRecording.ts';
import { Loading } from '../Loading.tsx';
import type { ClearableStore } from '../storage/store.ts';
import { useLoaded } from '../useLoaded.ts';
import { emptyCaseFile, loadCaseFile, saveCaseFile } from './caseFile.ts';
import { IncidentScreen, type IncidentScreenProps } from './IncidentScreen.tsx';
import { loadedIncident, loadIncident } from './loadIncident.ts';

type PassedOn = Omit<IncidentScreenProps, 'incident' | 'caseFile' | 'onChange' | 'onStartOver'>;

interface IncidentPageProps extends PassedOn {
  incidentId: string;
  store: ClearableStore;
}

/** Opens an incident once its Recording has arrived. */
export default function IncidentPage({ incidentId, ...rest }: IncidentPageProps) {
  const incident = useLoaded(() => loadIncident(incidentId), loadedIncident(incidentId));
  if (!incident) return <Loading shape="workspace" />;
  return <SavedIncident incident={incident} {...rest} />;
}

interface SavedIncidentProps extends PassedOn {
  incident: IncidentRecording;
  store: ClearableStore;
}

/** Opens the incident where the player left it, and keeps what they do from there. */
function SavedIncident({ incident, store, ...rest }: SavedIncidentProps) {
  const [restarts, setRestarts] = useState(0);
  return (
    <IncidentScreen
      key={restarts}
      store={store}
      incident={incident}
      caseFile={loadCaseFile(store, incident)}
      onChange={(caseFile) => saveCaseFile(store, incident, caseFile)}
      onStartOver={() => {
        saveCaseFile(store, incident, emptyCaseFile);
        setRestarts(restarts + 1);
      }}
      {...rest}
    />
  );
}
