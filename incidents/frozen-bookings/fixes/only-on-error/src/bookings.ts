import type { Clock } from './clock.ts';
import type { ConnectionPool } from './connectionPool.ts';

export interface BookingRequest {
  court: string;
  /** The hour somebody wants to play, such as `Thu 18:00`. */
  slot: string;
  member: string;
}

export type BookingResult = 'booked' | 'taken';

export class Bookings {
  private readonly pool: ConnectionPool;
  private readonly clock: Clock;

  constructor(pool: ConnectionPool, clock: Clock) {
    this.pool = pool;
    this.clock = clock;
  }

  async book({ court, slot, member }: BookingRequest): Promise<BookingResult> {
    const connection = await this.pool.take();
    try {
      const [existing] = await connection.query(
        'SELECT member FROM bookings WHERE court = ? AND slot = ?',
        court,
        slot,
      );
      if (existing) return 'taken';

      // Somebody else can still get in between the two queries. Then nothing is inserted.
      const inserted = await connection.query(
        'INSERT INTO bookings VALUES (NULL, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id',
        court,
        slot,
        member,
        this.clock.now().toISOString(),
      );
      this.pool.giveBack(connection);
      return inserted.length === 1 ? 'booked' : 'taken';
    } catch (error) {
      this.pool.giveBack(connection);
      throw error;
    }
  }
}
