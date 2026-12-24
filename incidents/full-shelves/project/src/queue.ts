/** One order that has to be packed. */
export interface Message {
  id: string;
  orderId: string;
  /** 1 the first time the queue gives this message out, 2 the next time, and so on. */
  delivery: number;
}

/**
 * The queue service we rent. It promises that every message arrives at least once.
 *
 * A message stays in the queue until somebody confirms it. If that doesn't happen in time,
 * the queue assumes the worker is gone and gives the message out again.
 */
export interface Queue {
  /** Waits until there are messages, then gives out as many as there are, up to `max`. */
  receive(max: number): Promise<Message[]>;

  /** Takes a message out of the queue for good. */
  confirm(messageId: string): Promise<void>;
}
