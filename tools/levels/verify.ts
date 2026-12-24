import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { recordingSchema, type Recording } from '../../web/src/levels/recording.ts';
import { locateAcceptedLine, locateLead } from '../leads.ts';
import { browserProject, runsInBrowser } from './browserProject.ts';
import { copyTree } from './files.ts';
import { judgeRuns } from './judge.ts';
import { instrument, parseSource, stripMarkers } from './markers.ts';
import { runnerFor } from './runners/index.ts';
import type { Runner } from './runners/types.ts';
import { levelSpecSchema, type LevelSpec } from './spec.ts';

export class LevelError extends Error {}

/** One line the instrumented code wrote when it passed a Probe. */
interface ProbeHit {
  id: string;
  step: number;
  value: string;
}

/** Where a Level's files live, plus a scratch folder that is deleted afterwards. */
interface LevelFolders {
  level: string;
  project: string;
  scratch: string;
}

export async function readSpec(levelDir: string): Promise<LevelSpec> {
  const raw: unknown = JSON.parse(await readFile(join(levelDir, 'level.json'), 'utf8'));
  return levelSpecSchema.parse(raw);
}

/**
 * Runs a Level's real code three ways: as shipped, with each Fix option, and instrumented
 * to capture Probe values. Throws a LevelError that lists every problem if the bug doesn't
 * reproduce or a Fix option doesn't behave as labelled.
 */
export async function verifyLevel(
  levelDir: string,
  log: (message: string) => void = () => {},
): Promise<Recording> {
  const spec = await readSpec(levelDir);
  const runner = runnerFor(spec.language);
  const scratch = await mkdtemp(join(tmpdir(), `debuggery-${spec.id}-`));
  const folders: LevelFolders = { level: levelDir, project: join(levelDir, 'project'), scratch };

  try {
    log(`${spec.id}: running the buggy code`);
    const buggyPassed = await runBuggyProject(folders, runner);

    const fixPassed: Record<string, boolean> = {};
    for (const fix of spec.fixes) {
      log(`${spec.id}: trying Fix option ${fix.id}`);
      fixPassed[fix.id] = await runWithFix(folders, runner, fix.id);
    }

    const problems = judgeRuns(spec, { buggyPassed, fixPassed });
    if (problems.length > 0) throw new LevelError(problems.join('\n'));

    log(`${spec.id}: recording Probes`);
    const hits = await recordProbeHits(folders, runner);
    return await buildRecording(spec, folders, hits);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

async function runBuggyProject(folders: LevelFolders, runner: Runner): Promise<boolean> {
  const buggyDir = join(folders.scratch, 'buggy');
  await copyTree(folders.project, buggyDir, stripMarkers);
  return (await runner.run(buggyDir)).passed;
}

/** Applies one Fix option and the Hidden tests on top of the project, then runs every test. */
async function runWithFix(folders: LevelFolders, runner: Runner, fixId: string): Promise<boolean> {
  const fixedDir = join(folders.scratch, `fix-${fixId}`);
  await copyTree(folders.project, fixedDir, stripMarkers);
  await copyTree(join(folders.level, 'fixes', fixId), fixedDir);
  const hiddenTestsDir = join(folders.level, 'hidden');
  if (existsSync(hiddenTestsDir)) await copyTree(hiddenTestsDir, fixedDir);
  return (await runner.run(fixedDir)).passed;
}

async function recordProbeHits(folders: LevelFolders, runner: Runner): Promise<ProbeHit[]> {
  const instrumentedDir = join(folders.scratch, 'instrumented');
  await copyTree(folders.project, instrumentedDir, (source) =>
    instrument(source, runner.probeCall),
  );
  for (const supportDir of await runner.supportDirs(folders.project)) {
    await copyTree(supportDir, instrumentedDir);
  }
  const hitsFile = join(folders.scratch, 'hits.jsonl');
  await runner.run(instrumentedDir, { DEBUGGERY_PROBE_FILE: hitsFile });
  return readProbeHits(hitsFile);
}

async function readProbeHits(hitsFile: string): Promise<ProbeHit[]> {
  if (!existsSync(hitsFile)) return [];
  return (await readFile(hitsFile, 'utf8'))
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as ProbeHit);
}

async function buildRecording(
  spec: LevelSpec,
  { level: levelDir, project: projectDir }: LevelFolders,
  hits: ProbeHit[],
): Promise<Recording> {
  const files: Recording['files'] = [];
  const probes: Recording['probes'] = [];
  let fault: Recording['fault'] | null = null;

  for (const path of spec.show) {
    const parsed = parseSource(await readFile(join(projectDir, path), 'utf8'), path);
    files.push({ path, lines: withoutTrailingBlankLines(parsed.lines) });
    if (parsed.faultLine !== null) {
      if (fault) throw new LevelError(`${spec.id}: more than one @fault across shown files`);
      fault = { file: path, line: parsed.faultLine };
    }
    for (const marker of parsed.probes) {
      probes.push({
        id: marker.id,
        label: marker.label,
        file: path,
        line: marker.line,
        hits: hits
          .filter((hit) => hit.id === marker.id)
          .map(({ step, value }) => ({ step, value })),
      });
    }
  }
  if (!fault) throw new LevelError(`${spec.id}: no @fault marker in the shown files`);
  if (probes.length === 0) throw new LevelError(`${spec.id}: no @probe markers in the shown files`);
  const probeIds = probes.map((probe) => probe.id);
  if (new Set(probeIds).size !== probeIds.length) {
    throw new LevelError(`${spec.id}: duplicate Probe ids`);
  }

  const acceptedLines = spec.acceptedLines?.map((line) =>
    locateAcceptedLine(line, { files, fault }),
  );
  const shown = { files, fault, acceptedLines };
  return recordingSchema.parse({
    version: 1,
    id: spec.id,
    title: spec.title,
    language: spec.language,
    stack: spec.stack,
    difficulty: spec.difficulty,
    topics: spec.topics,
    concepts: spec.concepts,
    lessons: spec.lessons,
    minutes: spec.minutes,
    bugReport: spec.bugReport,
    files,
    fault,
    acceptedLines,
    leads: spec.leads?.map((lead) => locateLead(lead, shown)),
    probes,
    fixes: spec.fixes,
    explanation: spec.explanation,
    bestPractice: spec.bestPractice,
    pattern: spec.pattern,
    project: runsInBrowser(spec) ? await browserProject(levelDir) : undefined,
  });
}

function withoutTrailingBlankLines(lines: string[]): string[] {
  const trimmed = [...lines];
  while (trimmed.length > 0 && trimmed.at(-1)?.trim() === '') trimmed.pop();
  return trimmed;
}
