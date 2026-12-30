import { pathHref } from '../addresses/hrefs.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import { findPath } from './paths.ts';
import PathSection from './PathSection.tsx';

/** Gets a Path ready to draw at once, for the build to write and for the browser to take over. */
export function openBuiltPath(pathId: string): BuiltPage {
  if (!findPath(pathId)) throw new Error(`There’s no path called ${pathId}`);
  return {
    address: pathHref(pathId),
    render: ({ store }) => <PathSection pathId={pathId} store={store} />,
  };
}
