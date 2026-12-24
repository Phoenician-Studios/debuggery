/** How long things take, in seconds. The brief shows the ones a player needs. */
export const timings = {
  serverWork: 0.05,
  /** Saving an order, with or without its stock, or changing the stock on its own. */
  saveOrder: 0.1,
  sendJob: 0.02,
  /** A send that fails takes longer, because the server waits for an answer. */
  sendJobFails: 0.5,
  makeInvoice: 0.2,
  /** On a good day. Each rush says how slow the provider gets. */
  sendEmail: 0.3,
  /** People leave when nothing has happened by now. */
  patience: 10,
  /** A checkout that takes longer feels broken. */
  quickAnswer: 1,
  /** The queue gives a job to another worker when it hasn't been acknowledged by now. */
  handOutAgain: 30,
  crashedFor: 10,
};

export const servers = 4;
export const requestsPerServer = 20;
export const triesBeforeSetAside = 5;
/** The outbox is emptied this often. */
export const outboxEverySeconds = 1;
/** Looks this often for orders this old that have no confirmation. */
export const sweep = { everySeconds: 30, olderThan: 60 };
