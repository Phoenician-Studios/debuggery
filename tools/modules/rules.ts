import type { IRegularForbiddenRuleType } from 'dependency-cruiser';

/** An import that isn't allowed, and why. The checker prints the reason after the import. */
export type ImportRule = IRegularForbiddenRuleType & { name: string; comment: string };

/** The files in web/src that put the site together. They may import any folder. */
const entry = String.raw`^web/src/(App|main|takeOver|openBuiltPage)\.tsx?$`;
/** These import a folder from before there was a rule. They still have to move into one. */
const notMovedYet = String.raw`^web/src/(LostScreen|MovedPage|builtPage|loadPageFile|storedIds)\.tsx?$`;

export const rules: ImportRule[] = [
  {
    name: 'site',
    comment: 'The site runs in a browser. What it has in common with the API goes in shared/.',
    from: { path: '^web/' },
    to: { path: '^(worker|tools)/' },
  },
  {
    name: 'api',
    comment: 'The API runs on its own. What it has in common with the site goes in shared/.',
    from: { path: '^worker/' },
    to: { path: '^(web|tools)/' },
  },
  {
    name: 'shared',
    comment: 'Shared code depends on nothing else here, so that both sides can use it.',
    from: { path: '^shared/' },
    to: { path: '^(web|worker|tools)/' },
  },
  {
    name: 'tools',
    comment: 'The tools build the site and check its content. They have no business with the API.',
    from: { path: '^tools/' },
    to: { path: '^worker/' },
  },
  {
    name: 'outside-every-folder',
    comment: 'Every folder may import this file, so it can’t import one. Move it into a folder.',
    from: { path: '^web/src/[^/]+$', pathNot: [entry, notMovedYet] },
    to: { path: '^web/src/[^/]+/' },
  },
  {
    name: 'entry',
    comment: 'This file puts the whole site together, so a folder that needs it needs everything.',
    from: { path: '^web/src/[^/]+/' },
    to: { path: entry },
  },
  {
    name: 'files-in-a-circle',
    comment: 'One of them runs before the others are ready, and what it imports can be missing.',
    from: {},
    to: { circular: true, viaOnly: { dependencyTypesNot: ['type-only'] } },
  },
];

export const foldersInACircle: ImportRule = {
  name: 'folders-in-a-circle',
  comment:
    'None of them can then change or move without the others. Move what they share to a folder of its own.',
  scope: 'folder',
  from: { path: '^web/src/[^/]+$' },
  to: { circular: true },
};

/**
 * Folders in web/src that import each other in a circle from before there was a rule. The list only
 * gets shorter: a folder that's out of every circle has to come off it.
 */
export const tangledFolders: readonly string[] = [
  'account',
  'addresses',
  'blueprints',
  'bug-hunt',
  'code',
  'dsa',
  'editor',
  'galaxy',
  'incidents',
  'interview-plan',
  'interview-practice',
  'interviews',
  'languages',
  'learn',
  'lessons',
  'level-list',
  'levels',
  'list-nav',
  'menu',
  'next-step',
  'play-counts',
  'player-progress',
  'practice',
  'problems',
  'progress',
  'progress-sync',
  'reviews',
  'settings',
  'system-design',
  'track-nav',
  'workspace',
];
