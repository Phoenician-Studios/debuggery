/** Sorts version numbers like "2.4.1" from oldest to newest. */
export function sortVersions(versions: string[]): string[] {
  // 1.10.0 becomes 1100 and 1.9.2 becomes 192, which compare as numbers.
  return [...versions].sort((a, b) => Number(a.replaceAll('.', '')) - Number(b.replaceAll('.', '')));
}

/** The version the "Update available" banner offers. */
export function latestVersion(versions: string[]): string | undefined {
  const sorted = sortVersions(versions);
  return sorted.at(-1);
}
