/** Sorts version numbers like "2.4.1" from oldest to newest. */
export function sortVersions(versions: string[]): string[] {
  return [...versions].sort(); // @fault
}

/** The version the "Update available" banner offers. */
export function latestVersion(versions: string[]): string | undefined {
  const sorted = sortVersions(versions);
  // @probe sorted "versions from oldest to newest": sorted
  return sorted.at(-1);
}
