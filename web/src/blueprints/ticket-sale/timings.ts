/** How long things take, in seconds. The brief shows the ones a player needs. */
export const timings = {
  serverWork: 0.06,
  readMap: 0.04,
  readSeat: 0.005,
  saveSeat: 0.02,
  /** Between reading a seat and saving it, when those are two steps. */
  betweenSteps: 0.04,
  /** How long one claim keeps every other claim out, when they go one at a time. */
  saleLock: 0.03,
  /** People reload when nothing has happened by now. */
  patience: 10,
  /** Anything slower than this feels broken. */
  quickAnswer: 2,
};

export const requestsPerServer = 6;
