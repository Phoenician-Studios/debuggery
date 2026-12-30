import type { IModule } from 'dependency-cruiser';
import { circleFrom } from './circle.ts';

const reason =
  'None of them can then change or move without the others. Move what they share to a folder of its own.';

/** An import that leads from one folder of the site to another. */
interface Link {
  from: string;
  to: string;
  file: string;
  imported: string;
}

/**
 * The folders of the site that import each other in a circle, with the files that tie them together.
 *
 * dependency-cruiser can look for circles of folders too, but it takes a folder inside another for
 * one of its own, and then misses the circles that go through it.
 */
export function folderProblems(modules: readonly IModule[]): string[] {
  const links = linksBetweenFolders(modules);
  const problems = [...new Set(links.map(({ from }) => from))].flatMap((folder) => {
    const circle = shortestCircle(folder, links);
    return circle ? [describeCircle(circle, links)] : [];
  });
  return [...new Set(problems)];
}

const folderOf = (file: string) => /^web\/src\/([^/]+)\//.exec(file)?.[1];

function linksBetweenFolders(modules: readonly IModule[]): Link[] {
  return modules.flatMap(({ source, dependencies }) =>
    dependencies.flatMap(({ resolved }) => {
      const from = folderOf(source);
      const to = folderOf(resolved);
      if (from === undefined || to === undefined || from === to) return [];
      return [{ from, to, file: source, imported: resolved }];
    }),
  );
}

/** The folders on the shortest way from one back to itself, if there is a way. */
function shortestCircle(start: string, links: readonly Link[]): string[] | undefined {
  const reached = new Set<string>();
  let ways = [[start]];
  while (ways.length > 0) {
    const longer: string[][] = [];
    for (const way of ways) {
      for (const { from, to } of links) {
        if (from !== way.at(-1) || reached.has(to)) continue;
        if (to === start) return way;
        reached.add(to);
        longer.push([...way, to]);
      }
    }
    ways = longer;
  }
  return undefined;
}

function describeCircle(circle: readonly string[], links: readonly Link[]): string {
  const folders = circleFrom(circle);
  const steps = folders.slice(1).flatMap((to, index) => {
    const link = links.find((one) => one.from === folders[index] && one.to === to);
    return link ? [`  ${link.file} imports ${link.imported}`] : [];
  });
  return [`These folders import each other: ${folders.join(' → ')}`, ...steps, reason].join('\n');
}
