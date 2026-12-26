import { blueprintHref } from '../addresses/hrefs.ts';
import type { BuiltPage } from '../builtPage.ts';
import BlueprintSection from './BlueprintSection.tsx';
import { blueprints } from './catalog.ts';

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
