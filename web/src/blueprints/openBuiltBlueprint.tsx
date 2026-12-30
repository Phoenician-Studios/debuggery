import { blueprintHref } from '../addresses/hrefs.ts';
import { blueprints } from '../catalog/blueprints.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import BlueprintSection from './BlueprintSection.tsx';

/** Gets a lab ready to draw at once, for the build to write and for the browser to take over. */
export function openBuiltBlueprint(blueprintId: string): BuiltPage {
  if (!blueprints.some(({ id }) => id === blueprintId)) {
    throw new Error(`There’s no lab called ${blueprintId}`);
  }
  return {
    address: blueprintHref(blueprintId),
    render: ({ store }) => <BlueprintSection blueprintId={blueprintId} store={store} />,
  };
}
