import type { Env } from './env.ts';
import { health } from './health.ts';

export type Handler = (request: Request, env: Env) => Promise<Response>;

interface Route {
  method: string;
  path: string;
  handle: Handler;
}

const routes: Route[] = [{ method: 'GET', path: '/api/health', handle: health }];

export type Match =
  | { kind: 'found'; route: Route }
  | { kind: 'wrong-method'; path: string; allowed: string[] }
  | { kind: 'unknown' };

export function matchRoute(method: string, path: string): Match {
  const onPath = routes.filter((route) => route.path === path);
  if (onPath.length === 0) return { kind: 'unknown' };

  const route = onPath.find((candidate) => candidate.method === method);
  if (route) return { kind: 'found', route };
  return { kind: 'wrong-method', path, allowed: onPath.map((candidate) => candidate.method) };
}
