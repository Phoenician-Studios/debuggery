import type { suggest as Suggest } from './suggest.ts';

let loaded: typeof Suggest | undefined;

/** Downloads what finds a suggestion elsewhere, which takes the titles of everything on the site. */
export async function loadSuggest(): Promise<typeof Suggest> {
  loaded ??= (await import('./suggest.ts')).suggest;
  return loaded;
}

/** What `loadSuggest` brought, if it's here already. */
export const suggestSoFar = () => loaded;
