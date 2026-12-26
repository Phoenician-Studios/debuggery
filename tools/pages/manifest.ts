import { z } from 'zod/mini';

/** The parts we use of the list Vite makes of its built files, by the path of their source. */
export const manifestSchema = z.record(
  z.string(),
  z.object({
    file: z.string(),
    css: z.optional(z.array(z.string())),
    imports: z.optional(z.array(z.string())),
  }),
);

export type Manifest = z.infer<typeof manifestSchema>;

export interface PageFiles {
  styles: string[];
  scripts: string[];
}

/** The one module that the build made of a folder, such as an experiment. */
export function moduleOf(manifest: Manifest, folder: string): string {
  const [name, ...others] = Object.keys(manifest).filter((key) => key.startsWith(`${folder}/`));
  if (!name || others.length > 0) throw new Error(`Expected one module in ${folder}`);
  return name;
}

/** The scripts and styles that some modules need, without the ones that `entry` has loaded. */
export function filesFor(manifest: Manifest, modules: readonly string[], entry: string): PageFiles {
  const loaded = withImports(manifest, [entry]);
  const chunks = [...withImports(manifest, modules)]
    .filter((name) => !loaded.has(name))
    .map((name) => chunkIn(manifest, name));
  return {
    styles: [...new Set(chunks.flatMap(({ css = [] }) => css))],
    scripts: chunks.map(({ file }) => file),
  };
}

/** The modules and everything they import, each after its own imports, whose styles it builds on. */
function withImports(manifest: Manifest, modules: readonly string[]): Set<string> {
  const seen = new Set<string>();
  const inOrder = new Set<string>();
  const visit = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    chunkIn(manifest, name).imports?.forEach(visit);
    inOrder.add(name);
  };
  modules.forEach(visit);
  return inOrder;
}

function chunkIn(manifest: Manifest, name: string): Manifest[string] {
  const chunk = manifest[name];
  if (!chunk) throw new Error(`The build has no ${name}`);
  return chunk;
}
