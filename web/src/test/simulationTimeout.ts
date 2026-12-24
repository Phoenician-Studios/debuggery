/**
 * For tests that play a whole lab run. One takes up to a second here, and several times as long on
 * a busy CI machine, which is too close to the five seconds that a test gets otherwise.
 */
export const simulationTimeout = 20_000;
