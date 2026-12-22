/**
 * Adds up how many units of a product are in stock across warehouses.
 * fetchCount(warehouse) asks that warehouse's inventory API and resolves to a number.
 */
export async function totalStock(warehouses, fetchCount) {
  let total = 0;
  warehouses.forEach(async (warehouse) => { // @fault
    const count = await fetchCount(warehouse);
    // @probe counted "warehouse and its count": { warehouse, count }
    total += count;
  });
  // @probe returned "total when returned": total
  return total;
}
