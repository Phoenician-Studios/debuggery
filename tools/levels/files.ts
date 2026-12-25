import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

/** Every file under a folder, as paths relative to it, skipping build output. */
export async function listFiles(root: string): Promise<string[]> {
  const paths: string[] = [];
  async function walk(dir: string) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (['node_modules', 'target', '.git', '__pycache__'].includes(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else paths.push(relative(root, full));
    }
  }
  await walk(root);
  return paths.sort();
}

/** Copies a folder's files into another, rewriting text files through transform. */
export async function copyTree(
  from: string,
  to: string,
  transform: (source: string, path: string) => string = (source) => source,
): Promise<void> {
  for (const path of await listFiles(from)) {
    const target = join(to, path);
    await mkdir(dirname(target), { recursive: true });
    if (/\.(java|js|mjs|tsx?|py|json|properties|xml|sql|md)$/.test(path)) {
      await writeFile(target, transform(await readFile(join(from, path), 'utf8'), path));
    } else {
      await cp(join(from, path), target);
    }
  }
}

/** Copies only the named files, given as paths relative to both folders. */
export async function copyFiles(from: string, to: string, paths: readonly string[]): Promise<void> {
  for (const path of paths) {
    const target = join(to, path);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(from, path), target);
  }
}
