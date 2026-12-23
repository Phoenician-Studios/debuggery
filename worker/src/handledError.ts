/** Something failed in a way the player should see handled. The cause is still logged. */
export class HandledError extends Error {
  override name = 'HandledError';
  readonly response: Response;

  constructor(message: string, response: Response) {
    super(message);
    this.response = response;
  }
}

/** Turns a request down with an error code. The reason only goes to the log. */
export function refusal(status: number, code: string, reason: string): HandledError {
  return new HandledError(reason, Response.json({ error: code }, { status }));
}
