export const afternoonMinutes = 10;

interface Spell {
  from: number;
  until: number;
}

/** Everything that happens to the shop, whatever its design. Times are in seconds. */
export interface Afternoon {
  seed: number;
  ordersPerSecond: number;
  /** The plant everyone wants: its share of the orders, and how many there are. */
  scarce: { share: number; stock: number };
  slowMail: Spell & { seconds: number };
  /** Of all calls to the mail provider. */
  mailErrors: number;
  /** Orders whose invoice can never be made. */
  brokenOrders: number;
  /** Half of the workers stop at this moment. */
  workersCrashAt: number | null;
  /** The queue takes no new jobs. */
  queueDown: Spell | null;
}

/** The afternoon the player designs for, and can run as often as they like. */
export const weekday: Afternoon = {
  seed: 5,
  ordersPerSecond: 10,
  scarce: { share: 0.2, stock: 600 },
  slowMail: { from: 260, until: 320, seconds: 10 },
  mailErrors: 0.01,
  brokenOrders: 0,
  workersCrashAt: null,
  queueDown: null,
};

/** The afternoon a design has to survive after it meets every target on the first one. */
export const sale: Afternoon = {
  seed: 17,
  ordersPerSecond: 25,
  scarce: { share: 0.4, stock: 1500 },
  slowMail: { from: 120, until: 180, seconds: 20 },
  mailErrors: 0.01,
  brokenOrders: 0.005,
  workersCrashAt: 170,
  queueDown: { from: 420, until: 430 },
};
