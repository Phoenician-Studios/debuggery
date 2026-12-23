/** Whether a tool's `--version` output says it's this release, or a patch of it. */
export function isRelease(printed: string, release: string): boolean {
  const [version] = /\d+(\.\d+)+|\b\d+\b/.exec(printed.replace(/^Picked up .*\n/gm, '')) ?? [];
  return version === release || (version?.startsWith(`${release}.`) ?? false);
}
