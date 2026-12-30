/** Built by `tools/summaries` from each problem.json. */
declare module 'virtual:problem-summaries' {
  import type { ProblemSummary } from './problemSpec.ts';

  const summaries: readonly ProblemSummary[];
  export default summaries;
}

declare module 'virtual:problem-terms' {
  import type { ProblemTerms } from './problemSpec.ts';

  const terms: readonly ProblemTerms[];
  export default terms;
}
