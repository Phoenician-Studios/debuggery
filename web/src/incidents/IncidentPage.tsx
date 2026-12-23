import { useLoaded } from '../useLoaded.ts';
import { IncidentScreen, type IncidentScreenProps } from './IncidentScreen.tsx';
import { loadIncident } from './loadIncident.ts';

type IncidentPageProps = Omit<IncidentScreenProps, 'incident'> & { incidentId: string };

/** Opens an incident once its Recording has arrived. */
export default function IncidentPage({ incidentId, ...rest }: IncidentPageProps) {
  const incident = useLoaded(() => loadIncident(incidentId));
  if (!incident) return <p className="notice">Loading…</p>;
  return <IncidentScreen incident={incident} {...rest} />;
}
