/** Built by `tools/summaries` from the Recordings. */
declare module 'virtual:level-summaries' {
  import type { LevelSummary } from './recording.ts';

  const summaries: readonly LevelSummary[];
  export default summaries;
}

declare module 'virtual:level-reports' {
  import type { LevelReport } from './recording.ts';

  const reports: readonly LevelReport[];
  export default reports;
}
