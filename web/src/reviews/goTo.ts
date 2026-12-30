/** Brings the start of an element into view and gives it the focus. */
export function goTo(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: 'start' });
}
