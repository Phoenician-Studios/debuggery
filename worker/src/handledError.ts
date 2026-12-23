/** Something failed in a way the player should see handled. The cause is still logged. */
export class HandledError extends Error {
  override name = 'HandledError';
  readonly response: Response;

  constructor(message: string, response: Response) {
    super(message);
    this.response = response;
  }
}
