import { incidentHref } from '../addresses/hrefs.ts';
import { findIncident } from '../catalog/incidents.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import IncidentSection from './IncidentSection.tsx';
import { loadIncident } from './loadIncident.ts';

/** Gets an incident ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltIncident(incidentId: string): Promise<BuiltPage> {
  if (!findIncident(incidentId)) throw new Error(`There’s no incident called ${incidentId}`);
  await loadIncident(incidentId);
  return {
    address: incidentHref(incidentId),
    render: ({ store, onProgress }) => (
      <IncidentSection incidentId={incidentId} store={store} onProgress={onProgress} />
    ),
  };
}
