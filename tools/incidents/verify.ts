import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evidenceSchema,
  incidentRecordingSchema,
  type Evidence,
  type FixTest,
  type IncidentRecording,
} from '../../web/src/incidents/recording.ts';
import { locateLead } from '../leads.ts';
import { copyTree, listFiles } from '../levels/files.ts';
import { parseSource, stripMarkers } from '../levels/markers.ts';
import { exec } from '../levels/runners/exec.ts';
import { runnerFor } from '../levels/runners/index.ts';
import type { Runner } from '../levels/runners/types.ts';
import { diffFiles } from './fileDiff.ts';
import { hiddenTestResults, reportingEnv } from './hiddenTests.ts';
import { readIncidentSpec, type IncidentSpec } from './spec.ts';

export class IncidentError extends Error {}

const packagesDir = fileURLToPath(new URL('../../node_modules', import.meta.url));

type Log = (message: string) => void;

/** Where an incident's files are. `shipped` is a scratch copy of the project without markers. */
interface IncidentFolders {
  incident: string;
  project: string;
  shipped: string;
  scratch: string;
}

/**
 * Runs an incident's real code and returns its Recording. Throws an IncidentError that lists
 * every problem unless the shipped tests pass, the Hidden tests catch the bug, and only the
 * correct Fix option passes them.
 */
export async function recordIncident(
  incidentDir: string,
  log: Log = () => {},
): Promise<IncidentRecording> {
  const spec = await readIncidentSpec(incidentDir);
  const scratch = await mkdtemp(join(tmpdir(), `debuggery-${spec.id}-`));
  const folders: IncidentFolders = {
    incident: incidentDir,
    project: join(incidentDir, 'project'),
    shipped: join(scratch, 'shipped'),
    scratch,
  };
  try {
    // Packages such as PostgreSQL are found from the scratch folder like they are from the repo.
    await symlink(packagesDir, join(scratch, 'node_modules'));
    await copyTree(folders.project, folders.shipped, stripMarkers);
    const { problems, fixTests } = await checkTests(spec, folders, log);
    if (problems.length > 0) throw new IncidentError(problems.join('\n'));

    log(`${spec.id}: running the scenario`);
    return await buildRecording(spec, folders, {
      evidence: await runScenario(spec, folders),
      fixTests,
    });
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

interface TestCheck {
  problems: string[];
  /** What the Hidden tests said about each Fix option, by its id. */
  fixTests: Record<string, FixTest[]>;
}

/** An incident starts from a green suite that misses the bug, as most real ones do. */
async function checkTests(
  spec: IncidentSpec,
  folders: IncidentFolders,
  log: Log,
): Promise<TestCheck> {
  const runner = runnerFor(spec.language);
  const hidden = join(folders.incident, 'hidden');
  const run = (name: string, overlays: string[]) =>
    runLayers([folders.shipped, ...overlays], join(folders.scratch, name), runner);
  const problems: string[] = [];
  const fixTests: TestCheck['fixTests'] = {};

  log(`${spec.id}: running the shipped tests`);
  const shipped = await run('green', []);
  if (!shipped.passed) {
    problems.push(`${spec.id}: the shipped tests should pass\n${shipped.output}`);
  }
  if ((await run('buggy', [hidden])).passed) {
    problems.push(`${spec.id}: the Hidden tests pass on the shipped code, so they miss the bug.`);
  }

  for (const fix of spec.fixes) {
    log(`${spec.id}: trying Fix option ${fix.id}`);
    const fixDir = join(folders.incident, 'fixes', fix.id);
    if (!existsSync(fixDir)) {
      problems.push(`${spec.id}: fixes/${fix.id} is missing`);
      continue;
    }
    const { passed, output } = await run(`fix-${fix.id}`, [fixDir, hidden]);
    fixTests[fix.id] = await hiddenTestResults(join(folders.scratch, `fix-${fix.id}`));
    if (fix.correct && !passed) {
      problems.push(`${spec.id}: the correct Fix option "${fix.id}" fails the tests\n${output}`);
    }
    if (!fix.correct && passed) {
      problems.push(`${spec.id}: the wrong Fix option "${fix.id}" passes the tests`);
    }
  }
  return { problems, fixTests };
}

async function runLayers(layers: readonly string[], target: string, runner: Runner) {
  for (const layer of layers) await copyTree(layer, target);
  return runner.run(target, reportingEnv(target));
}

/** The project's record script plays the incident through the shipped code and writes what it left. */
async function runScenario(
  { language }: IncidentSpec,
  { shipped, scratch }: IncidentFolders,
): Promise<Evidence> {
  const script = `scenario/record.${language === 'typescript' ? 'ts' : 'js'}`;
  const evidenceFile = join(scratch, 'evidence.json');
  const { code, output } = await exec(process.execPath, [script, evidenceFile], {
    cwd: shipped,
  });
  if (code !== 0) throw new IncidentError(`The scenario doesn't run:\n${output}`);
  return evidenceSchema.parse(JSON.parse(await readFile(evidenceFile, 'utf8')));
}

async function buildRecording(
  spec: IncidentSpec,
  folders: IncidentFolders,
  { evidence, fixTests }: { evidence: Evidence } & Pick<TestCheck, 'fixTests'>,
): Promise<IncidentRecording> {
  const { files, fault } = await readShownFiles(spec, folders.project);
  const correctFix = spec.fixes.find(({ correct }) => correct);
  if (!correctFix) throw new IncidentError(`${spec.id}: no correct Fix option`);

  return incidentRecordingSchema.parse({
    ...spec,
    ...evidence,
    version: 1,
    fixes: spec.fixes.map((fix) => ({ ...fix, tests: fixTests[fix.id] })),
    files,
    fault,
    leads: spec.leads.map((lead) => locateLead(lead, { files, fault })),
    tables: evidence.tables.map((table) => describe(spec, 'tables', table)),
    plans: evidence.plans?.map((plan) => describe(spec, 'plans', plan)),
    deploys: await Promise.all(spec.deploys.map((deploy) => withChanges(deploy, folders))),
    fixDiff: await changesFrom(folders.shipped, join(folders.incident, 'fixes', correctFix.id)),
  });
}

/** Adds the sentence that incident.json has about a table or a query plan. */
function describe<Item extends { name: string }>(
  spec: IncidentSpec,
  kind: 'tables' | 'plans',
  item: Item,
): Item & { about: string } {
  const about = spec[kind]?.[item.name];
  const what = kind === 'tables' ? 'table' : 'query plan';
  if (!about) throw new IncidentError(`${spec.id}: say what the ${what} "${item.name}" is`);
  return { ...item, about };
}

type ShownFiles = Pick<IncidentRecording, 'files' | 'fault'>;

async function readShownFiles(spec: IncidentSpec, projectDir: string): Promise<ShownFiles> {
  const files: IncidentRecording['files'] = [];
  const faults: IncidentRecording['fault'][] = [];
  for (const path of spec.show) {
    const { lines, faultLine } = parseSource(await readFile(join(projectDir, path), 'utf8'), path);
    files.push({ path, lines: lines.slice(0, lines.findLastIndex((line) => line.trim()) + 1) });
    if (faultLine !== null) faults.push({ file: path, line: faultLine });
  }
  const [fault] = faults;
  if (!fault || faults.length > 1) {
    throw new IncidentError(`${spec.id}: the shown files need exactly one @fault marker`);
  }
  return { files, fault };
}

async function withChanges(deploy: IncidentSpec['deploys'][number], folders: IncidentFolders) {
  const before = join(folders.incident, 'deploys', deploy.id, 'before');
  const changes = await diffFiles({ before, after: folders.shipped }, await listFiles(before));
  if (changes.length === 0) throw new IncidentError(`Deploy ${deploy.id} doesn't change anything`);
  return { ...deploy, changes };
}

async function changesFrom(before: string, overlay: string) {
  return diffFiles({ before, after: overlay }, await listFiles(overlay));
}
