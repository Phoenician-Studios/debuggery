import type { ConnectionPool } from './connectionPool.ts';

/** The page that shows which hours are taken. */
export class CourtCalendar {
  private readonly pool: ConnectionPool;

  constructor(pool: ConnectionPool) {
    this.pool = pool;
  }

  async takenSlots(court: string): Promise<string[]> {
    const connection = await this.pool.take();
    try {
      const rows = await connection.query('SELECT slot FROM bookings WHERE court = ?', court);
      return rows.map(({ slot }) => String(slot));
    } finally {
      this.pool.giveBack(connection);
    }
  }
}
