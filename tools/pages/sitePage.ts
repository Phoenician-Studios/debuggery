/** A page of the site that gets a file of its own. */
export interface SitePage {
  address: string;
  /** Without the site's name. */
  title: string;
  description: string;
  /** The modules it needs from the start, as Vite's manifest names them. */
  modules: readonly string[];
}

/** Loads a module of the app, given its type and its path from `web/`. Only Vite can load them. */
export type LoadModule = <T>(file: string) => Promise<T>;
