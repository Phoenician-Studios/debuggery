/** What the shop finishes before it says "order confirmed". */
export type BeforeAnswer = 'everything' | 'order-and-stock' | 'order-only';
/** How a job gets onto the queue. */
export type Handover = 'send-first' | 'save-first' | 'outbox' | 'sweep';
export type Acknowledge = 'before' | 'after';
export type OnFailure = 'drop' | 'at-once' | 'set-aside';
export type OnRepeat = 'nothing' | 'check' | 'key';

/** Everything the player decides. */
export interface Design {
  beforeAnswer: BeforeAnswer;
  handover: Handover;
  workers: number;
  acknowledge: Acknowledge;
  onFailure: OnFailure;
  onRepeat: OnRepeat;
}

export const limits = { workers: { min: 1, max: 60 } };

/** What the shop has always done. The queue is there already, but nothing uses it. */
export const firstDesign: Design = {
  beforeAnswer: 'everything',
  handover: 'save-first',
  workers: 2,
  acknowledge: 'before',
  onFailure: 'drop',
  onRepeat: 'nothing',
};

export const prices = { worker: 4, serversAndDatabase: 100 };

/** Dollars for the afternoon. */
export const costOf = ({ workers }: Design): number =>
  prices.serversAndDatabase + workers * prices.worker;
