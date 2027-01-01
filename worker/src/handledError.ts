/** Something failed in a way the player should see handled. The cause is still logged. */
export class HandledError extends Error {
  override name = 'HandledError';
  readonly response: Response;
  /** The error code in the response, when that's what it is. */
  readonly code: string | undefined;

  constructor(message: string, response: Response, code?: string) {
    super(message);
    this.response = response;
    this.code = code;
  }
}

/** Turns a request down with an error code. The reason only goes to the log. */
export function refusal(status: number, code: string, reason: string): HandledError {
  return new HandledError(reason, Response.json({ error: code }, { status }), code);
}
