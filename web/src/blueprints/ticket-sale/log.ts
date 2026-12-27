export type EventKind =
  | 'arrived'
  | 'let in'
  | 'saw the map'
  | 'got the seat'
  | 'seat was taken'
  | 'no seats free'
  | 'request failed'
  | 'walked away'
  | 'hold ran out'
  | 'got a ticket'
  | 'paid for a lost seat'
  | 'gave up'
  | 'told it is sold out'
  | 'server stopped';

export interface LogEvent {
  /** Seconds after the doors open. */
  at: number;
  kind: EventKind;
  /** Null when it isn't about one customer. */
  customer: number | null;
  seat?: number | undefined;
  /** How long the request took, in seconds. */
  took?: number | undefined;
  /** The seat was gone already when this customer was sent the map. */
  wasGone?: boolean | undefined;
}

export type Note = (
  kind: EventKind,
  customer: { index: number } | null,
  more?: Pick<LogEvent, 'seat' | 'took' | 'wasGone'>,
) => void;
