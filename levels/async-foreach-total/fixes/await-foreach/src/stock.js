/**
 * Adds up how many units of a product are in stock across warehouses.
 * fetchCount(warehouse) asks that warehouse's inventory API and resolves to a number.
 */
export async function totalStock(warehouses, fetchCount) {
  let total = 0;
  await warehouses.forEach(async (warehouse) => {
    const count = await fetchCount(warehouse);
    total += count;
  });
  return total;
}
