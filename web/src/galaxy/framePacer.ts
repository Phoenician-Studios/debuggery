const slowFrame = 26;
const framesToJudge = 18;
const lowestResolution = 0.5;

/**
 * Watches how long frames take while the camera is moving, and asks for a smaller picture
 * when the device can't keep up. It never goes back up, because switching back and forth is
 * more noticeable than a slightly softer sky.
 */
export class FramePacer {
  #resolution = 1;
  #total = 0;
  #count = 0;

  /** The share of full resolution to draw at. */
  get resolution() {
    return this.#resolution;
  }

  /** Takes the time since the last frame. True when `resolution` has just gone down. */
  isTooSlow(milliseconds: number): boolean {
    // A long gap means the tab was hidden or the page was busy, not that drawing is slow.
    if (milliseconds > 250) return false;
    this.#total += milliseconds;
    this.#count += 1;
    if (this.#count < framesToJudge) return false;
    const average = this.#total / this.#count;
    this.#total = 0;
    this.#count = 0;
    if (average < slowFrame || this.#resolution <= lowestResolution) return false;
    this.#resolution = Math.max(lowestResolution, this.#resolution * 0.75);
    return true;
  }
}
