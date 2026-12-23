import type { ConnectionPool, Row } from './connectionPool.ts';

/** How often each member played, for the front desk. It reads every booking there ever was. */
export async function makeDeskReport(pool: ConnectionPool): Promise<Row[]> {
  const connection = await pool.take();
  try {
    return await connection.query(
      'SELECT member, COUNT(*) AS bookings FROM bookings GROUP BY member ORDER BY bookings DESC',
    );
  } finally {
    pool.giveBack(connection);
  }
}
