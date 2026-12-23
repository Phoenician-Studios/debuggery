import type { DatabaseSync } from 'node:sqlite';

export interface Basket {
  customer: string;
  item: string;
  totalCents: number;
}

export type OrderStatus = 'new' | 'paid' | 'declined' | 'checking payment';

export interface Order extends Basket {
  id: string;
  status: OrderStatus;
  /** The charge that paid for the order, once there is one. */
  chargeId: string | null;
}

const firstOrderNumber = 2040;

export class Orders {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`
      CREATE TABLE orders (
        id TEXT PRIMARY KEY,
        customer TEXT NOT NULL,
        item TEXT NOT NULL,
        total_cents INTEGER NOT NULL,
        status TEXT NOT NULL,
        charge_id TEXT
      )
    `);
  }

  create({ customer, item, totalCents }: Basket): Order {
    const { count } = this.db.prepare('SELECT count(*) AS count FROM orders').get() as {
      count: number;
    };
    const id = `F-${firstOrderNumber + count}`;
    this.db
      .prepare('INSERT INTO orders VALUES (?, ?, ?, ?, ?, NULL)')
      .run(id, customer, item, totalCents, 'new');
    return this.get(id);
  }

  get(id: string): Order {
    const row = this.db
      .prepare(
        `SELECT id, customer, item, total_cents AS totalCents, status, charge_id AS chargeId
         FROM orders WHERE id = ?`,
      )
      .get(id);
    if (!row) throw new Error(`There's no order ${id}`);
    return { ...row } as unknown as Order;
  }

  /** The first charge to pay for an order is the one we keep. */
  markPaid(id: string, chargeId: string): void {
    this.db
      .prepare(`UPDATE orders SET status = 'paid', charge_id = coalesce(charge_id, ?) WHERE id = ?`)
      .run(chargeId, id);
  }

  setStatus(id: string, status: OrderStatus): void {
    this.db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  }
}
