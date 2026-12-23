/** Sorts version numbers like "2.4.1" from oldest to newest. */
export function sortVersions(versions: string[]): string[] {
  return [...versions].sort((a, b) => {
    const left = a.split('.').map(Number);
    const right = b.split('.').map(Number);
    for (let i = 0; i < Math.max(left.length, right.length); i++) {
      const difference = (left[i] ?? 0) - (right[i] ?? 0);
      if (difference !== 0) return difference;
    }
    return 0;
  });
}

/** The version the "Update available" banner offers. */
export function latestVersion(versions: string[]): string | undefined {
  const sorted = sortVersions(versions);
  return sorted.at(-1);
}
