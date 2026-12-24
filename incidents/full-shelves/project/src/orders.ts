import type { DatabaseSync } from 'node:sqlite';

export interface Order {
  id: string;
  tea: string;
  boxes: number;
}

export class Orders {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  add({ id, tea, boxes }: Order, placedAt: Date): void {
    this.db
      .prepare('INSERT INTO orders VALUES (?, ?, ?, ?)')
      .run(id, tea, boxes, placedAt.toISOString());
  }

  get(id: string): Order {
    const row = this.db.prepare('SELECT id, tea, boxes FROM orders WHERE id = ?').get(id);
    if (!row) throw new Error(`There's no order ${id}`);
    return { ...row } as unknown as Order;
  }
}
