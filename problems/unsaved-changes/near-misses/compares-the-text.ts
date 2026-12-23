export function hasChanged(saved: unknown, current: unknown): boolean {
  return JSON.stringify(saved) !== JSON.stringify(current);
}
