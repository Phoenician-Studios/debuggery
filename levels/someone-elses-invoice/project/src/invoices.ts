export interface Invoice {
  number: string;
  /** The company it was sent to. */
  accountId: string;
  /** Who placed the order. */
  orderedBy: string;
  totalInCents: number;
}

/** Who is signed in. The server reads it from the session cookie. */
export interface Session {
  userId: string;
  accountId: string;
}

export interface Request {
  session: Session | null;
  params: { number: string };
  query: Record<string, string | undefined>;
}

export type Response = { status: 200; invoice: Invoice } | { status: 401 | 404 };

/** GET /invoices: everything sent to the company you work for. */
export function listInvoices(session: Session, invoices: Invoice[]): Invoice[] {
  return invoices.filter((invoice) => invoice.accountId === session.accountId);
}

/**
 * GET /invoices/:number: one of the invoices from that list. Every colleague can open it.
 * Any other number gets a 404, so nobody can find out which ones exist.
 */
export function showInvoice(request: Request, invoices: Invoice[]): Response {
  const { session, params } = request;
  if (!session) return { status: 401 };

  const invoice = invoices.find(({ number }) => number === params.number); // @fault
  // @probe found "who asked, and whose invoice it is": { askedBy: session.accountId, sentTo: invoice?.accountId }
  if (!invoice) return { status: 404 };
  // @probe listed "numbers on this customer's list": listInvoices(session, invoices).map(({ number }) => number)
  return { status: 200, invoice };
}
