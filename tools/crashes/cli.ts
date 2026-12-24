import { existsSync, readFileSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { fileURLToPath } from 'node:url';
import { locate } from './locate.ts';

const [, file, line, column] = /^([\w.-]+\.js):(\d+):(\d+)$/.exec(process.argv[2] ?? '') ?? [];
if (!file) {
  console.error('Give the place from the crashes table, such as index-iMhuVw8i.js:12:3456.');
  process.exit(1);
}

const mapPath = fileURLToPath(new URL(`../../dist/assets/${file}.map`, import.meta.url));
if (!existsSync(mapPath)) {
  console.error(
    `There's no source map for ${file}. Check out the commit in the crash's version column, then run "pnpm vite build --sourcemap hidden".`,
  );
  process.exit(1);
}

const map = new SourceMap(JSON.parse(readFileSync(mapPath, 'utf8')));
console.log(locate(map, Number(line), Number(column)) ?? 'Nothing of ours is at that place.');
