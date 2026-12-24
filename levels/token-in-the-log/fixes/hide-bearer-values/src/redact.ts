/** What must never be written to the log. */
const SECRET_NAMES = ['password', 'token', 'cookie', 'authorization', 'x-api-key'];

/** A copy of the value that's safe to log, however deep the secrets are in it. */
export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (typeof value !== 'object' || value === null) return value;

  const safe: Record<string, unknown> = {};
  for (const [name, inner] of Object.entries(value)) {
    const isBearerToken = typeof inner === 'string' && inner.startsWith('Bearer ');
    const isSecret = isBearerToken || SECRET_NAMES.includes(name);
    safe[name] = isSecret ? '[hidden]' : redact(inner);
  }
  return safe;
}
