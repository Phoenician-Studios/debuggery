/**
 * Reads one row of the weekly stock export, Monday to Sunday, such as
 * "12,7,30,10,0,4,9", into an array of unit counts.
 */
export function parseDailyCounts(row) {
  const cells = row.split(',');
  // @probe cells "cells after splitting": cells
  const counts = cells.map(parseInt); // @fault
  // @probe counts "counts returned": counts
  return counts;
}
