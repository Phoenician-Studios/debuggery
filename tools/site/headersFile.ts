/** The indented lines that follow a path in a Cloudflare `_headers` file. */
export function linesUnder(path: string, headers: string): string[] {
  const lines = headers.split('\n');
  const start = lines.indexOf(path);
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => !/^\s+\S/.test(line));
  return rest.slice(0, end === -1 ? undefined : end).map((line) => line.trim());
}
