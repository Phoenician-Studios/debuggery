import type { LoadingShape } from '../Loading.tsx';
import type { Route } from './route.ts';

export type SectionId =
  'bug-hunt' | 'incidents' | 'reviews' | 'problems' | 'labs' | 'learn' | 'interviews' | 'progress';

export interface Place {
  /** The section to mark in the menu. The home page and the pages about the site have none. */
  section: SectionId | null;
  /** What stands in for the page while it downloads. A workspace has something to solve open. */
  shape: LoadingShape;
}

const places: Readonly<Record<Route['screen'], Place>> = {
  home: { section: null, shape: 'article' },
  map: { section: 'bug-hunt', shape: 'map' },
  list: { section: 'bug-hunt', shape: 'list' },
  level: { section: 'bug-hunt', shape: 'workspace' },
  admin: { section: null, shape: 'article' },
  'admin-feedback': { section: null, shape: 'article' },
  'admin-support': { section: null, shape: 'article' },
  reviews: { section: 'reviews', shape: 'list' },
  review: { section: 'reviews', shape: 'workspace' },
  incidents: { section: 'incidents', shape: 'list' },
  incident: { section: 'incidents', shape: 'workspace' },
  labs: { section: 'labs', shape: 'list' },
  blueprint: { section: 'labs', shape: 'workspace' },
  learn: { section: 'learn', shape: 'list' },
  track: { section: 'learn', shape: 'article' },
  lesson: { section: 'learn', shape: 'article' },
  topics: { section: 'learn', shape: 'article' },
  topic: { section: 'learn', shape: 'article' },
  problems: { section: 'problems', shape: 'list' },
  problem: { section: 'problems', shape: 'workspace' },
  'interview-practice': { section: 'interviews', shape: 'list' },
  'interview-plan': { section: 'interviews', shape: 'list' },
  question: { section: 'interviews', shape: 'article' },
  interview: { section: 'interviews', shape: 'article' },
  progress: { section: 'progress', shape: 'list' },
  account: { section: null, shape: 'article' },
  privacy: { section: null, shape: 'article' },
  feedback: { section: null, shape: 'article' },
  support: { section: null, shape: 'article' },
  lost: { section: null, shape: 'article' },
};

/** Where a page is in the menu, and how it loads. */
export function placeOf({ screen }: Route): Place {
  return places[screen];
}
