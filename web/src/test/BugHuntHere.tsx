import type { ComponentProps } from 'react';
import { useAddress } from '../addresses/currentAddress.ts';
import { routeAt } from '../addresses/route.ts';
import { BugHunt } from '../bug-hunt/BugHunt.tsx';

/** Bug Hunt as the site shows it, following the address. It draws nothing at another page's. */
export function BugHuntHere(props: Omit<ComponentProps<typeof BugHunt>, 'route'>) {
  const route = routeAt(useAddress());
  switch (route.screen) {
    case 'map':
    case 'list':
    case 'level':
    case 'admin':
      return <BugHunt route={route} {...props} />;
    default:
      return null;
  }
}
