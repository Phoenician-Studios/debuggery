import { z } from 'zod';
import { versionOf } from '../site-version/vitePlugin.ts';
import { firstLoadAssets } from './firstLoad.ts';

export interface SiteResponse {
  status: number;
  contentType: string;
  body: string;
}

/** Asks the site for a path, and rejects when no answer comes back. */
export type Ask = (path: string) => Promise<SiteResponse>;

const health = z.object({ database: z.literal('ok') });

/** Lists what is wrong with a site that should be serving the build of `commit`. */
export async function liveSiteProblems(ask: Ask, commit: string): Promise<string[]> {
  const problems = await Promise.all([pageProblems(ask, versionOf(commit)), healthProblems(ask)]);
  return problems.flat();
}

async function pageProblems(ask: Ask, version: string): Promise<string[]> {
  const page = await answer(ask, '/');
  if (typeof page === 'string') return [page];
  const files = firstLoadAssets(page.body);
  if (!files.some((file) => file.endsWith('.js'))) return ['The home page has no script.'];
  const fromFiles = await Promise.all(files.map((file) => fileProblems(ask, `/${file}`)));
  return [...versionProblems(page.body, version), ...fromFiles.flat()];
}

function versionProblems(html: string, version: string): string[] {
  const served = /<meta name="version" content="([^"]*)"/.exec(html)?.[1];
  if (served === version) return [];
  return [
    `The site serves ${served ?? 'a build with no version'}, but production is at ${version}.`,
  ];
}

/** A missing file is answered with the home page and status 200, so the type is what gives it away. */
async function fileProblems(ask: Ask, path: string): Promise<string[]> {
  const file = await answer(ask, path);
  if (typeof file === 'string') return [file];
  const type = path.endsWith('.js') ? 'javascript' : 'css';
  return file.contentType.includes(type) ? [] : [`${path} came back as ${file.contentType}.`];
}

async function healthProblems(ask: Ask): Promise<string[]> {
  const response = await answer(ask, '/api/health');
  if (typeof response === 'string') return [response];
  const isHealthy = health.safeParse(parseJson(response.body)).success;
  return isHealthy ? [] : ["/api/health didn't say that the database works."];
}

/** The response, or a sentence about why there isn't a good one. */
async function answer(ask: Ask, path: string): Promise<SiteResponse | string> {
  try {
    const response = await ask(path);
    return response.status === 200 ? response : `${path} answered ${response.status}.`;
  } catch (error) {
    return `${path} didn't answer: ${error instanceof Error ? error.message : String(error)}`;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Repeats a check until it finds nothing wrong, or gives what the last attempt found. */
export async function untilFine(
  check: () => Promise<string[]>,
  attempts: number,
  pause: () => Promise<unknown>,
): Promise<string[]> {
  const problems = await check();
  if (problems.length === 0 || attempts <= 1) return problems;
  await pause();
  return untilFine(check, attempts - 1, pause);
}
