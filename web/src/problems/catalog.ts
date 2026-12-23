import { problemSpecSchema, type Problem } from './problem.ts';

const specs = import.meta.glob<unknown>('../../../problems/*/problem.json', {
  eager: true,
  import: 'default',
});
const texts = import.meta.glob<string>(
  '../../../problems/*/{brief.md,approach.md,starter.ts,solution.ts,visible.test.ts,hidden.test.ts}',
  { eager: true, query: '?raw', import: 'default' },
);

const difficultyOrder: Record<Problem['difficulty'], number> = { easy: 0, medium: 1, hard: 2 };

/** Every coding problem, easiest first. Parsing here means a broken one fails the tests. */
export const problems: readonly Problem[] = Object.entries(specs)
  .map(([specPath, spec]) => {
    const text = (name: string) => {
      const path = specPath.replace('problem.json', name);
      const found = texts[path];
      if (found === undefined) throw new Error(`Missing ${path}`);
      return found;
    };
    return {
      ...problemSpecSchema.parse(spec),
      brief: text('brief.md'),
      approach: text('approach.md'),
      starter: text('starter.ts'),
      solution: text('solution.ts'),
      visibleTest: text('visible.test.ts'),
      hiddenTest: text('hidden.test.ts'),
    };
  })
  .sort(
    (a, b) =>
      difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty] ||
      a.title.localeCompare(b.title),
  );

export function findProblem(id: string): Problem | undefined {
  return problems.find((problem) => problem.id === id);
}
