/** Up to this, a click still shows its result within 200 ms, which takes two frames. */
const slowFrame = 80;
const framesInARow = 6;

/**
 * Watches how long frames take while the map is at rest, and decides whether the sky keeps moving.
 * On a device that draws it with the processor, that takes so much of the page's time that buttons
 * answer late. A smaller picture would still leave them late, so the sky goes still. It never
 * starts again, because switching back and forth is more noticeable than a sky that holds still.
 */
export class RestPacer {
  #slowInARow = 0;

  get isStill(): boolean {
    return this.#slowInARow >= framesInARow;
  }

  /** Takes the time since the last frame, and whether the tab was hidden for some of it. */
  watch(milliseconds: number, wasHidden: boolean): void {
    if (this.isStill || wasHidden) return;
    this.#slowInARow = milliseconds > slowFrame ? this.#slowInARow + 1 : 0;
  }
}
