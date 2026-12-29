/**
 * Props for a link that say when somebody follows it, here or in another tab. The right mouse
 * button counts, because its menu opens a new tab too and never tells the page what was chosen.
 * Somebody who only copied the address counts as well, which is rarer and does less harm than a
 * page in a new tab that doesn't know where it was opened from.
 */
export function whenFollowed(onFollow: () => void) {
  return { onClick: onFollow, onAuxClick: onFollow };
}
