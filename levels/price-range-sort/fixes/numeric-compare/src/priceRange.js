/**
 * Finds the cheapest and most expensive product in a category, for the price filter
 * at the top of each category page. Prices are whole cents.
 */
export function priceRange(products) {
  const prices = products.map((product) => product.priceCents).sort((a, b) => a - b);
  return { lowestCents: prices[0], highestCents: prices[prices.length - 1] };
}
