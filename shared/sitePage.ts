import { z } from 'zod/mini';

/** A page of the site, as its address without the `#`, such as `/bug-hunt/pagination-gap`. */
export const sitePageSchema = z.string().check(z.maxLength(200), z.regex(/^(\/[a-z0-9-]+)+$/));

/** The page an address names, or null for the home page and for anything that can't be one of ours. */
export function pageAt(address: string): string | null {
  // A search or a filter in the address could hold something the person typed, so it's left out. So
  // is the language after a page about a data structure.
  const [page] = address.replace(/^\/#/, '').split(/[?#]/);
  return sitePageSchema.safeParse(page).data ?? null;
}
