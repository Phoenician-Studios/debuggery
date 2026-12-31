/** What's on its way through a real connection right now. */
export class Traffic {
  private readonly moving = new Set<unknown>();

  /** Something was sent, and nobody has received it yet. */
  moves(what: unknown): void {
    this.moving.add(what);
  }

  /** It has arrived, or it never will. */
  rests(what: unknown): void {
    this.moving.delete(what);
  }

  /** Waits until nothing is on its way and all code has reacted to what arrived. */
  async settle(): Promise<void> {
    for (let quietTurns = 0; quietTurns < 3; quietTurns += 1) {
      await new Promise((resolve) => setImmediate(resolve));
      if (this.moving.size > 0) quietTurns = -1;
    }
  }
}
