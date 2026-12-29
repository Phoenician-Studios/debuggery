import type { IViolation } from 'dependency-cruiser';
import { circleFrom } from './circle.ts';
import { folderProblems } from './folderProblems.ts';
import { readImports } from './readImports.ts';
import { rules } from './rules.ts';

/**
 * Every import in a project that breaks one of our rules, with the reason for the rule. The folders
 * in `tangled` import each other in a circle from before there was a rule.
 */
export async function importProblems(
  project: string,
  tangled: readonly string[],
): Promise<string[]> {
  const { modules, summary } = await readImports(project, rules);
  const problems = summary.violations.map(describeProblem);
  return [...new Set(problems), ...folderProblems(modules, tangled)];
}

function describeProblem({ from, to, cycle, rule }: IViolation): string {
  const reason = rules.find(({ name }) => name === rule.name)?.comment;
  const problem = cycle
    ? `These files import each other: ${circleFrom(cycle.map(({ name }) => name)).join(' → ')}`
    : `${from} imports ${to}`;
  return `${problem}\n${reason}`;
}
