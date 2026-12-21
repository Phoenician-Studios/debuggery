import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { recordingSchema, type Recording } from '../../web/src/levels/recording.ts';
import { copyTree } from './files.ts';
import { judgeRuns } from './judge.ts';
import { instrument, parseSource, stripMarkers } from './markers.ts';
import { mavenRunner } from './runners/maven.ts';
import { nodeRunner } from './runners/node.ts';
import type { Runner } from './runners/types.ts';
import { levelSpecSchema, type LevelSpec } from './spec.ts';

const runners: Record<LevelSpec['language'], Runner> = {
  java: mavenRunner,
  javascript: nodeRunner,
};

export class LevelError extends Error {}

export async function readSpec(levelDir: string): Promise<LevelSpec> {
  const raw: unknown = JSON.parse(await readFile(join(levelDir, 'level.json'), 'utf8'));
  return levelSpecSchema.parse(raw);
}

interface Hit {
  id: string;
  step: number;
  value: string;
}

async function readHits(file: string): Promise<Hit[]> {
  if (!existsSync(file)) return [];
  return (await readFile(file, 'utf8'))
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Hit);
}

/**
 * Runs a Level's real code: proves the bug, proves every Fix option, records every Probe.
 * Throws LevelError listing what is wrong when the Level isn't sound.
 */
export async function verifyLevel(levelDir: string, log: (msg: string) => void = () => {}) {
  const spec = await readSpec(levelDir);
  const runner = runners[spec.language];
  const projectDir = join(levelDir, 'project');
  const work = await mkdtemp(join(tmpdir(), `debuggery-${spec.id}-`));
  try {
    log(`${spec.id}: running the buggy code`);
    const buggyDir = join(work, 'buggy');
    await copyTree(projectDir, buggyDir, stripMarkers);
    const buggyPassed = (await runner.run(buggyDir)).passed;

    const fixPassed: Record<string, boolean> = {};
    for (const fix of spec.fixes) {
      log(`${spec.id}: trying Fix option ${fix.id}`);
      const fixDir = join(work, `fix-${fix.id}`);
      await copyTree(projectDir, fixDir, stripMarkers);
      await copyTree(join(levelDir, 'fixes', fix.id), fixDir);
      if (existsSync(join(levelDir, 'hidden'))) await copyTree(join(levelDir, 'hidden'), fixDir);
      fixPassed[fix.id] = (await runner.run(fixDir)).passed;
    }

    const problems = judgeRuns(spec, { buggyPassed, fixPassed });
    if (problems.length > 0) throw new LevelError(problems.join('\n'));

    log(`${spec.id}: recording Probes`);
    const recordDir = join(work, 'record');
    await copyTree(projectDir, recordDir, (source) => instrument(source, runner.probeCall));
    await copyTree(runner.supportDir, recordDir);
    const probeFile = join(work, 'hits.jsonl');
    await runner.run(recordDir, { DEBUGGERY_PROBE_FILE: probeFile });
    const hits = await readHits(probeFile);

    return buildRecording(spec, projectDir, hits);
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

async function buildRecording(
  spec: LevelSpec,
  projectDir: string,
  hits: Hit[],
): Promise<Recording> {
  const files: Recording['files'] = [];
  const probes: Recording['probes'] = [];
  let fault: Recording['fault'] | null = null;

  for (const path of spec.show) {
    const parsed = parseSource(await readFile(join(projectDir, path), 'utf8'), path);
    files.push({ path, lines: trimTrailingBlank(parsed.lines) });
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
        hits: hits.filter((h) => h.id === marker.id).map(({ step, value }) => ({ step, value })),
      });
    }
  }
  if (!fault) throw new LevelError(`${spec.id}: no @fault marker in the shown files`);
  if (probes.length === 0) throw new LevelError(`${spec.id}: no @probe markers in the shown files`);
  const ids = probes.map((p) => p.id);
  if (new Set(ids).size !== ids.length) throw new LevelError(`${spec.id}: duplicate Probe ids`);

  return recordingSchema.parse({
    version: 1,
    id: spec.id,
    title: spec.title,
    language: spec.language,
    stack: spec.stack,
    difficulty: spec.difficulty,
    topics: spec.topics,
    bugReport: spec.bugReport,
    files,
    fault,
    probes,
    fixes: spec.fixes,
    explanation: spec.explanation,
    bestPractice: spec.bestPractice,
  });
}

function trimTrailingBlank(lines: string[]): string[] {
  const out = [...lines];
  while (out.length > 0 && out[out.length - 1]?.trim() === '') out.pop();
  return out;
}
