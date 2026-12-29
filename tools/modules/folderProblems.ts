import type { IModule, IViolation } from 'dependency-cruiser';
import { circleFrom } from './circle.ts';
import { readImports } from './readImports.ts';
import { foldersInACircle } from './rules.ts';

const site = 'web/src/';
const listFile = 'tools/modules/rules.ts';
/** The rules for these are with the others: they're either for every folder or put the site together. */
const filesOutsideFolders = String.raw`^${site}[^/]+\.\w+$`;

/**
 * The folders of the site that import each other in a circle, with the files that tie them together.
 * The ones in `tangled` are let off, until they're out of every circle.
 */
export async function folderProblems(
  project: string,
  tangled: readonly string[],
): Promise<string[]> {
  const { modules, summary } = await readImports(
    project,
    [foldersInACircle],
    [filesOutsideFolders],
  );
  const inACircle = new Set(summary.violations.map(({ from }) => nameOf(from)));
  const circles = summary.violations
    .filter(({ from }) => !tangled.includes(nameOf(from)))
    .map((violation) => describeCircle(violation, modules));
  const untangled = tangled
    .filter((folder) => !inACircle.has(folder))
    .map((folder) => `${folder} is in no circle any more. Take it off the list in ${listFile}.`);
  return [...new Set(circles), ...untangled];
}

const nameOf = (folder: string) => folder.replace(site, '');

function describeCircle({ cycle = [] }: IViolation, modules: readonly IModule[]): string {
  const folders = circleFrom(cycle.map(({ name }) => name));
  const names = folders.map(nameOf).join(' → ');
  const links = folders
    .slice(1)
    .map((to, index) => `  ${linkBetween(folders[index], to, modules)}`);
  return [`These folders import each other: ${names}`, ...links, foldersInACircle.comment].join(
    '\n',
  );
}

/** One import that leads from a folder to another. There can be more. */
function linkBetween(from = '', to: string, modules: readonly IModule[]): string {
  for (const { source, dependencies } of modules) {
    if (!source.startsWith(`${from}/`)) continue;
    const link = dependencies.find(({ resolved }) => resolved.startsWith(`${to}/`));
    if (link) return `${source} imports ${link.resolved}`;
  }
  return `${from} imports ${to}`;
}
