import type { ReactNode } from 'react';

interface SystemProps {
  /** Fades the pictures, for a run whose design has changed since. */
  isOutdated: boolean;
  children: ReactNode;
}

/** A design as a row of boxes. */
export function System({ isOutdated, children }: SystemProps) {
  return (
    <ol
      className="system"
      data-outdated={isOutdated}
      aria-label="The design, in the order a request passes through it"
    >
      {children}
    </ol>
  );
}

interface SystemBoxProps {
  name: string;
  setup: string;
  /** From 0, idle, to 1, busy the whole time. */
  busy?: number | undefined;
  picture?: ReactNode;
  /** How it's doing. */
  children: ReactNode;
}

/** One part of a design, with a picture of the room it has and how much is in use. */
export function SystemBox({ name, setup, busy = 0, picture, children }: SystemBoxProps) {
  return (
    <li className="system__box" data-swamped={busy > 0.95}>
      <div>
        <h3>{name}</h3>
        <p>{setup}</p>
      </div>
      {picture && <div className="system__picture">{picture}</div>}
      <div className="system__state">{children}</div>
    </li>
  );
}
