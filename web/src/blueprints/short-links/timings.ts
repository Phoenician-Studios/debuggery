/** How long things take, in seconds. The brief shows the ones a player needs. */
export const timings = {
  serverWork: 0.05,
  readLink: 0.1,
  saveLink: 0.1,
  /** People click again when nothing has happened by now. */
  patience: 3,
  /** Anything slower than this feels broken. */
  quickAnswer: 0.4,
};

export const requestsPerServer = 20;
export const databaseQueries = 20;
