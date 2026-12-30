/** How long we wait for the payment provider to respond before we give up on a try. */
export const paymentTimeoutMs = 10_000;

/** How many times we try to take a payment, counting the first. */
export const paymentTries = 3;

/** How long we wait between two tries. */
export const retryDelayMs = 500;
