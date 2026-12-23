/** Built by `tools/summaries` from the incidents' Recordings. */
declare module 'virtual:incident-summaries' {
  import type { IncidentSummary } from './recording.ts';

  const summaries: readonly IncidentSummary[];
  export default summaries;
}
