/** How an evening went for one design of the ticket sale. */
export interface TicketRun {
  servers: number;
  dollars: number;
  ticketsSold: number;
  /** The share of requests that failed or took too long, from 0 to 1. */
  poorShare: number;
}

export const seats = 1500;

/**
 * The same evening with one server and with twelve, everything else left alone. Running it takes
 * the whole engine, so the home page has a copy of the results. A test runs both again.
 */
export const oneServer: TicketRun = { servers: 1, dollars: 60, ticketsSold: 915, poorShare: 0.87 };
export const twelveServers: TicketRun = {
  servers: 12,
  dollars: 280,
  ticketsSold: 449,
  poorShare: 0.89,
};
