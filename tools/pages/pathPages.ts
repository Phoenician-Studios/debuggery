import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every Path. */
export async function pathPages(load: LoadModule): Promise<SitePage[]> {
  const { paths } =
    await load<typeof import('../../web/src/paths/paths.ts')>('/src/paths/paths.ts');
  const { pathHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return paths.map(({ id, name, promise, pages }) => ({
    address: pathHref(id),
    title: `${name} · Learning path`,
    description: `${promise} ${pages.length} pages in order, to read and to solve.`,
    modules: ['src/paths/openBuiltPath.tsx'],
  }));
}
