export const limit = 3;

export function shouldRing(count) {
  return count > limit; // @fault
}
