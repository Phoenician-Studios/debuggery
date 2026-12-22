/**
 * Adds up how many units of a product are in stock across warehouses.
 * fetchCount(warehouse) asks that warehouse's inventory API and resolves to a number.
 */
export async function totalStock(warehouses, fetchCount) {
  const counts = await Promise.all(warehouses.map((warehouse) => fetchCount(warehouse)));
  return counts.reduce((total, count) => total + count, 0);
}
