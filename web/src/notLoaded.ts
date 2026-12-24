/** Part of the site that couldn't be downloaded. Anything else that's thrown is a bug of ours. */
export class NotLoaded extends Error {
  override name = 'NotLoaded';

  constructor(cause: unknown) {
    super('The page did not load', { cause });
  }
}
