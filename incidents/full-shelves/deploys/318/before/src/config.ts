/** How many messages the worker fetches from the queue at a time. */
export const messagesPerVisit = 5;

/** How long the queue waits for a message to be confirmed before it gives it out again. */
export const giveAgainAfterMs = 10 * 60_000;
