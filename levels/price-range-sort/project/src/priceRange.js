/**
 * Finds the cheapest and most expensive product in a category, for the price filter
 * at the top of each category page. Prices are whole cents.
 */
export function priceRange(products) {
  const prices = products.map((product) => product.priceCents).sort(); // @fault
  // @probe sorted "prices after sorting": prices
  const range = { lowestCents: prices[0], highestCents: prices[prices.length - 1] };
  // @probe range "range returned": range
  return range;
}
