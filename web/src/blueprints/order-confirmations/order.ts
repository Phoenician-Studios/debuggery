/** One customer's order, and what became of its confirmation. */
export interface Order {
  id: number;
  at: number;
  /** For the plant everyone wants. */
  isScarce: boolean;
  /** Its invoice can never be made. */
  isBroken: boolean;
  isSaved: boolean;
  isRefused: boolean;
  /** Copies of the confirmation that reached the customer. */
  emails: number;
  firstEmailAt: number | null;
  /** The shop wrote down that the confirmation went out. */
  isRecorded: boolean;
  /** Its job reached the queue at least once. */
  isHandedOver: boolean;
  isSetAside: boolean;
  /** How often its invoice couldn't be made. */
  invoiceFailures: number;
  /** Pieces of work that can still lead to a confirmation. */
  pending: number;
}

export const newOrder = (
  id: number,
  at: number,
  kind: Pick<Order, 'isScarce' | 'isBroken'>,
): Order => ({
  id,
  at,
  ...kind,
  isSaved: false,
  isRefused: false,
  emails: 0,
  firstEmailAt: null,
  isRecorded: false,
  isHandedOver: false,
  isSetAside: false,
  invoiceFailures: 0,
  pending: 0,
});
