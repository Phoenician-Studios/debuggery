import { use, type ComponentProps } from 'react';
import { PlayAccessContext } from './playAccessContext.ts';

/** Part of a page to play with. It's left out for somebody who can't. */
export function PlayArea(props: ComponentProps<'div'>) {
  return use(PlayAccessContext) === 'open' ? <div {...props} /> : null;
}
