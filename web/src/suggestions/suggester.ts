import { loadChoice } from '../interview-plan/choice.ts';
import type { Suggester } from '../next-step/suggesterContext.ts';
import type { Suggest } from '../next-step/suggestion.ts';

let loaded: Suggest | undefined;

/** Finds the next step anywhere on the site. What it needs for that is downloaded only when asked. */
export const suggester: Suggester = {
  hasPlan: (store) => loadChoice(store) !== null,
  load: async () => {
    loaded ??= (await import('./suggest.ts')).suggest;
    return loaded;
  },
  soFar: () => loaded,
};
