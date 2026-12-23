/** Sorts version numbers like "2.4.1" from oldest to newest. */
export function sortVersions(versions: string[]): string[] {
  return [...versions].sort((a, b) => parseFloat(a) - parseFloat(b));
}

/** The version the "Update available" banner offers. */
export function latestVersion(versions: string[]): string | undefined {
  const sorted = sortVersions(versions);
  return sorted.at(-1);
}
