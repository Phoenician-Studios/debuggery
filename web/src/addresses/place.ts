import type { LoadingProps } from '../Loading.tsx';
import { homeHref, interviewPracticeHref, learnHref, universeHref } from './hrefs.ts';
import type { Route } from './route.ts';

export type SectionId = 'bug-hunt' | 'incidents' | 'labs' | 'learn' | 'progress';

export interface Place {
  /** The section to mark in the menu. The home page and the pages about the site have none. */
  section: SectionId | null;
  /** What stands in for the page while it downloads. App.test.tsx checks the headings and links. */
  loading: LoadingProps;
}

const backToLearn = { name: 'Learn', href: learnHref };

const places: Readonly<Record<Route['screen'], Place>> = {
  home: { section: null, loading: { shape: 'article' } },
  map: { section: 'bug-hunt', loading: { shape: 'map' } },
  list: { section: 'bug-hunt', loading: { shape: 'rows', title: 'Bug Hunt' } },
  level: { section: 'bug-hunt', loading: { shape: 'workspace' } },
  admin: { section: null, loading: { shape: 'article' } },
  'admin-feedback': { section: null, loading: { shape: 'article' } },
  reviews: {
    section: 'bug-hunt',
    loading: {
      shape: 'rows',
      title: 'Code review',
      back: { name: 'Bug Hunt', href: universeHref },
    },
  },
  review: { section: 'bug-hunt', loading: { shape: 'workspace' } },
  incidents: { section: 'incidents', loading: { shape: 'rows', title: 'Incidents' } },
  incident: { section: 'incidents', loading: { shape: 'workspace' } },
  labs: { section: 'labs', loading: { shape: 'columns', title: 'System design labs' } },
  blueprint: { section: 'labs', loading: { shape: 'workspace' } },
  learn: { section: 'learn', loading: { shape: 'panels', title: 'Learn' } },
  track: { section: 'learn', loading: { shape: 'article' } },
  lesson: { section: 'learn', loading: { shape: 'article' } },
  topics: { section: 'learn', loading: { shape: 'article' } },
  topic: { section: 'learn', loading: { shape: 'article' } },
  problems: { section: 'learn', loading: { shape: 'cards', title: 'Problems', back: backToLearn } },
  problem: { section: 'learn', loading: { shape: 'workspace' } },
  'interview-practice': {
    section: 'learn',
    loading: { shape: 'article', title: 'Interview practice', back: backToLearn },
  },
  'interview-plan': {
    section: 'learn',
    loading: {
      shape: 'article',
      title: 'Interview plan',
      back: { name: 'Interview practice', href: interviewPracticeHref },
    },
  },
  question: { section: 'learn', loading: { shape: 'article' } },
  interview: { section: 'learn', loading: { shape: 'article' } },
  progress: { section: 'progress', loading: { shape: 'overview', title: 'Progress' } },
  account: { section: null, loading: { shape: 'article', title: 'Account' } },
  privacy: {
    section: null,
    loading: { shape: 'article', title: 'Privacy', back: { name: 'Home', href: homeHref } },
  },
  feedback: { section: null, loading: { shape: 'article' } },
  lost: { section: null, loading: { shape: 'article' } },
};

/** Where a page is in the menu, and how it loads. */
export function placeOf({ screen }: Route): Place {
  return places[screen];
}
