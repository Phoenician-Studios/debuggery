import { learnHref } from '../addresses/hrefs.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import type { ClearableStore } from '../storage/store.ts';
import { findPath } from './paths.ts';
import { PathScreen } from './PathScreen.tsx';

interface PathSectionProps {
  pathId: string;
  store: ClearableStore;
}

/** The page of one Path. */
export default function PathSection({ pathId, store }: PathSectionProps) {
  const path = findPath(pathId);
  if (!path) {
    return (
      <LostScreen
        message={`There’s no path called “${pathId}”.`}
        nearby={{ name: 'Learn', href: learnHref }}
      />
    );
  }
  return <PathScreen key={path.id} path={path} store={store} />;
}
