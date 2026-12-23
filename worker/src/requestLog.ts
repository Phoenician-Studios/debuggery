export interface RequestLog {
  requestId: string;
  method: string;
  /** The route that matched, never the address itself, because a query string can hold a sign-in code. */
  route: string;
  status: number;
  durationMs: number;
  /** What went wrong, when the request failed unexpectedly. */
  error?: string;
}

/** Writes one JSON line for each request. Never add names, tokens or scores to it. */
export function logRequest(entry: RequestLog): void {
  const line = JSON.stringify({ event: 'request', ...entry });
  if (entry.error === undefined) console.log(line);
  else console.error(line);
}

export function describeError(error: unknown): string {
  return error instanceof Error
    ? `${error.name}: ${error.message}`
    : 'Something other than an Error was thrown';
}
