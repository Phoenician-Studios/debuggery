import { writeFileSync } from 'node:fs';
import { runThreeGoodbyes } from './threeGoodbyes.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db } = runThreeGoodbyes();
const table = (name: string, columns: string[], orderBy: string) => ({
  name,
  columns,
  rows: db
    .prepare(`SELECT ${columns.join(', ')} FROM ${name} ORDER BY ${orderBy}`)
    .all()
    .map((row) => Object.values(row)),
});

const evidence = {
  logs: lines,
  tables: [
    table('access_record', ['id', 'person', 'folder', 'result', 'at'], 'id'),
    table('members', ['team', 'person'], 'team, person'),
    table('team_folders', ['team', 'folder'], 'team, folder'),
    table('shares', ['folder', 'person', 'shared_by'], 'folder, person'),
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
